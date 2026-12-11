import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { resolveDeskBubAccount } from '@/lib/accounts/identity';
import { createAdminClient } from '@/lib/supabase/admin';
import { screenPrompt } from '@/lib/creem/moderation';
import { ACTION_CATALOG_VERSION, getAction } from './actions';
import { PRIVATE_PHOTO_PATH, storageImageUrl } from './media';
import { advanceJob, jobResponse, type Job } from './jobs';
import { admitPhotoAttempt, SupabaseJobStore } from './job-store';
import { PetMediaService } from './replicate';
import { generationProvider } from './provider';
import { debitGeneratedVideo, generationWallet } from '@/lib/creem/generation-wallet';
import type { ApimartModel } from './apimart';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

class InvalidGeneration extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
async function generationPayload(body: Record<string, unknown>, kind: Job['kind'], userId: string,
  wallet: { id: string; model: ApimartModel; tier: 'basic' | 'plus' }): Promise<Job['payload']> {
  if (typeof body.requestId !== 'string' || !uuid.test(body.requestId)) throw new InvalidGeneration('Please refresh the page before generating.', 400);
  let imageUrl: string;
  const privateIntake = kind === 'image';
  try { imageUrl = storageImageUrl(body.imageUrl, privateIntake ? PRIVATE_PHOTO_PATH : undefined); }
  catch { throw new InvalidGeneration('Please use a photo uploaded to DeskBub.', 400); }
  const payload: Job['payload'] = { imageUrl };
  const folder = kind === 'image' ? 'original' : 'processed';
  const parent = privateIntake ? PRIVATE_PHOTO_PATH : '/storage/v1/object/public/pet-photos/';
  if (!new URL(imageUrl).pathname.startsWith(`${parent}${folder}/${userId}/`)) {
    throw new InvalidGeneration('Please upload and process your photo again.', 400);
  }
  if (kind === 'video') {
    const action = getAction(body.petType, body.action);
    if (!action || action.id !== body.actionId || body.actionCatalogVersion !== ACTION_CATALOG_VERSION) {
      throw new InvalidGeneration('The action list has changed. Refresh the page and select your action again.', 409);
    }
    if (wallet.tier === 'basic' && action.index !== 0) {
      throw new InvalidGeneration('Basic includes the default action for your pet type.', 400);
    }
    Object.assign(payload, { prompt: action.prompt, action_id: action.id, action_index: action.index, action_label: action.label,
      catalog_version: ACTION_CATALOG_VERSION, pet_type: body.petType });
    payload.video_provider = 'apimart';
    payload.video_model = wallet.model;
    payload.creem_wallet = wallet.id;
  }
  if (kind === 'image' && !await admitPhotoAttempt(createAdminClient(), userId, 'review', body.requestId)) {
    throw new InvalidGeneration('Too many photo checks or a check for this request already started. Please wait and try again.', 429);
  }
  const moderation = await screenPrompt(payload.prompt ?? 'Remove the background of the supplied pet photo, preserving the pet and adding nothing.',
    userId, body.requestId);
  if (!moderation.passed) throw new InvalidGeneration(moderation.error, 400);
  payload.moderation_id = moderation.id;
  return payload;
}

function payloadFingerprint(payload: Job['payload']) {
  // Rechecking identical input can return a new audit ID without changing the job identity.
  const { moderation_id: _auditId, ...identity } = payload;
  return createHash('sha256').update(JSON.stringify(identity)).digest('hex');
}

async function walletForGeneration(userId: string) {
  const provider = generationProvider();
  const { data, error } = await createAdminClient().from('subscriptions').select('tier').eq('user_id', userId).single();
  if (error || (data?.tier !== 'basic' && data?.tier !== 'plus')) {
    throw new InvalidGeneration('Select Basic or Plus before generating.', 409);
  }
  const wallet = await generationWallet(userId);
  if (!wallet) throw new InvalidGeneration('Your generation credits are not available yet. Please try again or contact support.', 409);
  if (wallet.balance < 1) throw new InvalidGeneration('No generation credits remaining.', 409);
  return { ...wallet, model: provider.model, tier: data.tier as 'basic' | 'plus' };
}

export async function startGeneration(request: Request, kind: Job['kind']) {
  try {
    const account = await resolveDeskBubAccount();
    if (!account) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    const token = process.env.REPLICATE_API_TOKEN;
    if (!token) return NextResponse.json({ error: 'Pet generation is temporarily unavailable.' }, { status: 503 });
    const body = await request.json();
    const store = new SupabaseJobStore(createAdminClient());
    if (kind === 'image' && uuid.test(body.requestId)) {
      const saved = await store.read(account.userId, body.requestId);
      if (saved) {
        if (saved.kind !== kind || saved.payload.imageUrl !== body.imageUrl) throw new InvalidGeneration('This saved request uses a different photo.', 409);
        const response = jobResponse(saved);
        return NextResponse.json(response.body, { status: response.status });
      }
    }
    const payload = await generationPayload(body, kind, account.userId, await walletForGeneration(account.userId));
    let job: Job;
    try { job = await store.start(account.userId, body.requestId, kind, payloadFingerprint(payload), payload); }
    catch { return NextResponse.json({ error: 'This generation could not be reserved. Check your available generations or contact support.' }, { status: 409 }); }
    // Return the persisted ID before any paid step; a lost response can safely be
    // repeated with the same requestId. Processing is driven by the resume route.
    const response = jobResponse(job);
    return NextResponse.json(response.body, { status: response.status });
  } catch (error) {
    if (error instanceof InvalidGeneration) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: 'The request could not be saved. Your existing tasks are preserved.' }, { status: 503 });
  }
}

export async function startVideoBatch(request: Request) {
  try {
    const account = await resolveDeskBubAccount();
    if (!account) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    if (!process.env.REPLICATE_API_TOKEN) return NextResponse.json({ error: 'Pet generation is temporarily unavailable.' }, { status: 503 });
    const { requests } = await request.json();
    if (!Array.isArray(requests) || requests.length < 1 || requests.length > 5 ||
        new Set(requests.map(r => r.requestId)).size !== requests.length) {
      return NextResponse.json({ error: 'Choose between one and five actions.' }, { status: 400 });
    }
    const wallet = await walletForGeneration(account.userId);
    if (requests.length > wallet.balance || (wallet.tier === 'basic' && requests.length !== 1)) {
      throw new InvalidGeneration('Choose actions within your remaining generation credits.', 409);
    }
    const prepared = [];
    for (const body of requests) {
      const payload = await generationPayload(body, 'video', account.userId, wallet);
      prepared.push({ id: body.requestId, payload, fingerprint: payloadFingerprint(payload) });
    }
    let jobs;
    try { jobs = await new SupabaseJobStore(createAdminClient()).startBatch(account.userId, prepared); }
    catch { return NextResponse.json({ error: 'Your actions could not be reserved. Check your remaining generations or saved selection.' }, { status: 409 }); }
    return NextResponse.json({ success: true, jobs: jobs.map(j => ({ id: j.id, status: j.status })) });
  } catch (error) {
    if (error instanceof InvalidGeneration) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: 'Your selected actions could not be saved. Please refresh to check saved tasks.' }, { status: 503 });
  }
}

export async function continueGeneration(id: string, acknowledge = false) {
  try {
    const account = await resolveDeskBubAccount();
    if (!account) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    if (!uuid.test(id)) return NextResponse.json({ error: 'Generation not found.' }, { status: 404 });
    const db = createAdminClient();
    if (acknowledge) {
      const { data, error } = await db.from('deskbub_animation_jobs').update({ acknowledged_at: new Date().toISOString() })
        .eq('id', id).eq('user_id', account.userId).eq('status', 'succeeded').select('id').maybeSingle();
      if (error || !data) return NextResponse.json({ error: 'Output confirmation is unavailable.' }, { status: 409 });
      return NextResponse.json({ success: true });
    }
    const token = process.env.REPLICATE_API_TOKEN;
    if (!token) return NextResponse.json({ error: 'Pet generation is temporarily unavailable.' }, { status: 503 });
    const store = new SupabaseJobStore(db);
    const result = await advanceJob(store, new PetMediaService(token), account.userId, id, undefined,
      generationProvider(), debitGeneratedVideo);
    return NextResponse.json(result.body, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'Progress could not be retrieved. Your saved generation is preserved; resume it instead of starting another.' }, { status: 503 });
  }
}

export async function listGenerations() {
  try {
    const account = await resolveDeskBubAccount();
    if (!account) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    const { data, error } = await createAdminClient().from('deskbub_animation_jobs')
      .select('id,kind,payload,status,state,created_at,acknowledged_at')
      .eq('user_id', account.userId).order('created_at', { ascending: false }).limit(100);
    if (error) throw new Error('Jobs unavailable');
    const all = (data || []).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    const recoverable = all.filter(job => ['pending', 'uncertain'].includes(job.status) || (job.status === 'succeeded' && !job.acknowledged_at));
    // Batch reservation has one transaction/created_at. Count delivered siblings
    // without driving or charging those completed outputs again.
    const batchDates = new Set(recoverable.filter(job => job.kind === 'video').map(job => job.created_at));
    return NextResponse.json({ jobs: recoverable.map((job) => ({ id: job.id, kind: job.kind, status: job.status, phase: job.state?.phase,
      requestBody: job.kind === 'image' ? { imageUrl: job.payload.imageUrl } : {
        imageUrl: job.payload.imageUrl, petType: job.payload.pet_type, action: job.payload.action_index,
        actionId: job.payload.action_id, actionLabel: job.payload.action_label, actionCatalogVersion: job.payload.catalog_version,
      },
    })), videoJobs: all.filter(job => job.kind === 'video' && batchDates.has(job.created_at)).map(job => ({
      id: job.id, status: job.status, phase: job.state?.phase, actionLabel: job.payload.action_label, imageUrl: job.payload.imageUrl,
    })), usedImageUrls: all.filter(job => job.kind === 'video').map(job => job.payload.imageUrl) });
  } catch { return NextResponse.json({ error: 'Saved generations are temporarily unavailable.' }, { status: 503 }); }
}
