import { createHash, randomUUID } from 'node:crypto';
import { PetMediaService, MODELS, chromakeyInput, outputUrl } from './replicate';
import { downloadMedia, normalizeCutout, prepareGreenInput, preparePhotoInput, imageDataUri } from './media';
import type { ApimartModel, ApimartVideo } from './apimart';
import { reviewFrameUrls } from './video-review';

export type JobState = { phase: string; predictionId?: string; transientErrors?: number;
  creemDebitId?: string; photoReviewHash?: string; videoReviewHash?: string; videoReviewId?: string;
  videoSourceUrl?: string; keyPredictionId?: string; videoRecheckUrls?: string[]; recheckCursor?: number; recheckRetried?: boolean };
export type Job = {
  id: string; user_id: string; kind: 'image' | 'video'; status: 'pending' | 'succeeded' | 'failed' | 'uncertain';
  payload: { imageUrl: string; prompt?: string; action_id?: string; action_index?: number; action_label?: string;
    catalog_version?: string; pet_type?: string; video_provider?: 'apimart'; video_model?: ApimartModel;
    moderation_id?: string; creem_wallet?: string };
  state: JobState; result: Record<string, unknown> | null;
};
export interface JobStore {
  read(userId: string, id: string): Promise<Job | null>;
  lease(userId: string, id: string, token: string): Promise<Job | null>;
  save(job: Job, token: string, release: boolean): Promise<Job>;
  upload(job: Job, bytes: Buffer, contentType: string): Promise<string>;
  downloadOriginal(job: Job): Promise<Buffer>;
  stageReviewVideo(job: Job, bytes: Buffer, hash: string): Promise<void>;
  signedReviewVideo(job: Job, hash: string): Promise<string>;
  removeReviewVideo(job: Job, hash: string): Promise<void>;
}
export type MediaProvider = Pick<PetMediaService, 'create' | 'get' | 'file' | 'reviewVideo'>;
type ApimartPipeline = Pick<ApimartVideo, 'submit' | 'get' | 'download' | 'model' | 'reviewFrame'>;
export class MediaRejected extends Error {}

export function jobResponse(job: Job) {
  if (job.status === 'succeeded') return { status: 200, body: { success: true, jobId: job.id, ...job.result } };
  if (job.status === 'failed' || job.status === 'uncertain') return { status: 409, body: {
    jobId: job.id, status: job.status, phase: job.state.phase,
    error: job.state.phase === 'apimart_manual_review'
      ? 'The animation is waiting for manual review. This task is saved.'
      : job.status === 'uncertain'
      ? 'This generation needs support review before another attempt. Your saved task has been preserved.'
      : job.state.phase === 'review_rejected' ? 'The photo or animation could not pass content review. Please choose another photo.'
        : 'Processing failed. No automatic new generation was made.',
  } };
  return { status: 202, body: { jobId: job.id, status: 'processing', phase: job.state.phase, retryAfterMs: 5000 } };
}

// One resumable step per request. A persisted *_submitting phase without an ID
// is deliberately held for review rather than risking a second paid POST.
export async function advanceJob(store: JobStore, provider: MediaProvider, userId: string, id: string,
  images: { download: typeof downloadMedia; green: typeof prepareGreenInput; cutout: typeof normalizeCutout; photo: typeof preparePhotoInput } = {
    download: downloadMedia, green: prepareGreenInput, cutout: normalizeCutout, photo: preparePhotoInput,
  },
  apimart: ApimartPipeline,
  debit: (wallet: string, generation: string, moderation: string) => Promise<string>,
) {
  const existing = await store.read(userId, id);
  if (!existing) return { status: 404, body: { error: 'This saved generation could not be found.' } };
  if (existing.status !== 'pending') return jobResponse(existing);
  const token = randomUUID(); let job = await store.lease(userId, id, token);
  if (!job) return jobResponse(existing);
  const save = async (release = false) => { job = await store.save(job!, token, release); };
  const stop = async (status: 'failed' | 'uncertain') => { job!.status = status; await save(true); };
  if (!job.payload.moderation_id || (job.kind === 'video' &&
      (!job.payload.creem_wallet || job.payload.video_provider !== 'apimart'))) {
    await stop('uncertain');
    return jobResponse(job);
  }
  const originalPhoto = () => store.downloadOriginal(job!);
  const chargeVideo = async () => {
    if (job!.state.creemDebitId) return;
    const { creem_wallet: wallet, moderation_id: moderation } = job!.payload;
    if (!wallet || !moderation) throw new Error('A Creem wallet debit is required.');
    job!.state.creemDebitId = await debit(wallet, job!.id, moderation);
    await save();
  };
  const retryRecheck = async () => {
    if (job!.state.recheckRetried) {
      job!.state.phase = 'apimart_manual_review';
      await stop('uncertain');
    } else {
      job!.state.phase = 'apimart_recheck';
      job!.state.recheckRetried = true;
      await save(true);
    }
  };
  const clearReviewVideo = async () => {
    if (job!.state.videoReviewHash) {
      await store.removeReviewVideo(job!, job!.state.videoReviewHash).catch(() => {
        console.warn('Staged pet video could not be cleared.', job!.id);
      });
    }
  };
  const storeOutput = async (bytes: Buffer) => {
    if (job!.kind === 'video' && !bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) {
      throw new Error('Invalid transparent-video container.');
    }
    if (job!.kind === 'video') await chargeVideo();
    const url = await store.upload(job!, bytes, job!.kind === 'image' ? 'image/png' : 'video/webm');
    job!.result = job!.kind === 'image' ? { processedUrl: url } : {
      videoUrl: url, actionId: job!.payload.action_id, actionLabel: job!.payload.action_label,
    };
    job!.status = 'succeeded';
    await save(true);
  };
  try {
    const phase = job.state.phase;
    if (phase === 'apimart_recheck_submitting') {
      await retryRecheck();
    } else if (phase.endsWith('_submitting')) {
      await stop('uncertain');
    } else if (phase === 'new' && job.kind === 'image') {
      const original = await originalPhoto();
      const source = await imageDataUri(await images.photo(original));
      job.state = { phase: 'photo_review_submitting', photoReviewHash: createHash('sha256').update(original).digest('hex') };
      await save();
      const prediction = await provider.create(MODELS.photoModeration, { image: source }, '90s');
      if (!prediction.id) throw new Error('Photo review submission has no prediction ID.');
      job.state = { ...job.state, phase: 'photo_review_running', predictionId: prediction.id };
      await save(true);
    } else if (phase === 'photo_review_running') {
      if (!job.state.predictionId || !job.state.photoReviewHash) throw new Error('Photo review is missing its saved task.');
      const prediction = await provider.get(job.state.predictionId);
      if (['failed', 'canceled', 'aborted'].includes(prediction.status)) {
        await stop('failed');
      } else {
        if (prediction.status === 'succeeded') {
          const result = prediction.output;
          if (!result || typeof result !== 'object' || !('nsfw_detected' in result) || typeof result.nsfw_detected !== 'boolean' ||
              !('special' in result) || !Array.isArray(result.special)) {
            throw new Error('Photo review did not return an explicit decision.');
          }
          if (result.nsfw_detected || result.special.length > 0) throw new MediaRejected();
          job.state.phase = 'photo_review_passed';
        }
        job.state.transientErrors = 0;
        await save(true);
      }
    } else if (phase === 'new' && job.kind === 'video' && job.payload.video_provider === 'apimart') {
      if (job.payload.video_model !== apimart.model) {
        throw new Error('The approved APIMart model is unavailable for this saved task.');
      }
      const green = await images.green(await images.download(job.payload.imageUrl));
      job.state = { phase: 'apimart_submitting' };
      await save();
      const taskId = await apimart.submit(green, job.payload.prompt || '', job.id);
      job.state = { phase: 'apimart_running', predictionId: taskId };
      await save(true);
    } else if (phase === 'apimart_running') {
      if (!job.state.predictionId) throw new Error('The saved APIMart task cannot be resumed.');
      const task = await apimart.get(job.state.predictionId);
      if (task.status === 'failed') await stop('failed');
      else if (task.status === 'completed') {
        await chargeVideo();
        job.state.phase = 'apimart_stage_video';
        job.state.videoSourceUrl = task.url;
        await save(true);
      } else {
        job.state.transientErrors = 0;
        await save(true);
      }
    } else if (phase === 'apimart_stage_video') {
      if (!job.state.videoSourceUrl) throw new Error('The generated video is unavailable.');
      const source = await apimart.download(job.state.videoSourceUrl);
      if (source.subarray(4, 8).toString() !== 'ftyp') throw new Error('APIMart did not return a valid MP4.');
      const hash = createHash('sha256').update(source).digest('hex');
      await store.stageReviewVideo(job, source, hash);
      job.state = { ...job.state, phase: 'apimart_review_ready', videoReviewHash: hash, transientErrors: 0 };
      delete job.state.videoSourceUrl;
      await save(true);
    } else if (phase === 'apimart_review_ready') {
      if (!job.state.videoReviewHash) throw new Error('The review video is unavailable.');
      const url = await store.signedReviewVideo(job, job.state.videoReviewHash);
      job.state.phase = 'apimart_review_submitting';
      await save();
      const review = await provider.reviewVideo(url);
      if (!review.id) throw new Error('The review submission could not be confirmed.');
      job.state = { ...job.state, phase: 'apimart_review_running', videoReviewId: review.id };
      await save(true);
    } else if (phase === 'apimart_review_running') {
      if (!job.state.videoReviewId || !job.state.videoReviewHash) throw new Error('Video review is missing its saved task.');
      const review = await provider.get(job.state.videoReviewId);
      if (['failed', 'canceled', 'aborted'].includes(review.status)) {
        await clearReviewVideo();
        await stop('failed');
      } else {
        if (review.status === 'succeeded') {
          const screenshots = await reviewFrameUrls(provider, review.output);
          job.state.videoRecheckUrls = screenshots;
          job.state.phase = screenshots.length ? 'apimart_recheck' : 'apimart_key_ready';
        }
        job.state.transientErrors = 0;
        await save(true);
      }
    } else if (phase === 'apimart_recheck') {
      const cursor = job.state.recheckCursor ?? 0;
      const urls = job.state.videoRecheckUrls?.slice(cursor, cursor + 3);
      if (!job.state.videoReviewId || !urls?.length) throw new Error('Content recheck is unavailable.');
      job.state.phase = 'apimart_recheck_submitting';
      await save();
      const results = await Promise.allSettled(urls.map(async url => apimart.reviewFrame(await provider.file(url))));
      if (results.some(result => result.status === 'fulfilled' && result.value)) throw new MediaRejected();
      if (results.some(result => result.status === 'rejected')) {
        await retryRecheck(); return jobResponse(job!);
      }
      job.state.recheckCursor = cursor + urls.length;
      job.state.phase = job.state.recheckCursor === job.state.videoRecheckUrls!.length ? 'apimart_key_ready' : 'apimart_recheck';
      await save(true);
    } else if (phase === 'apimart_key_ready') {
      if (!job.state.videoReviewId || !job.state.videoReviewHash || !job.state.creemDebitId) {
        throw new Error('A completed video review and debit are required.');
      }
      const input = chromakeyInput(await store.signedReviewVideo(job, job.state.videoReviewHash));
      job.state.phase = 'apimart_key_submitting';
      await save();
      const key = await provider.create(MODELS.chromakey, input, '180s');
      if (!key.id) throw new Error('The chromakey task could not be confirmed.');
      job.state.phase = 'apimart_key_running';
      job.state.keyPredictionId = key.id;
      await save(true);
    } else if (phase === 'apimart_key_running') {
      if (!job.state.keyPredictionId) throw new Error('The chromakey task could not be found.');
      const key = await provider.get(job.state.keyPredictionId);
      if (key.status === 'succeeded') {
        await storeOutput(await provider.file(outputUrl(key.output)));
        await clearReviewVideo();
      } else if (['failed', 'canceled', 'aborted'].includes(key.status)) await stop('uncertain');
      else await save(true);
    } else if (job.kind === 'image' && phase === 'photo_review_passed') {
      const original = await originalPhoto();
      if (createHash('sha256').update(original).digest('hex') !== job.state.photoReviewHash) throw new MediaRejected();
      const source = await imageDataUri(await images.photo(original));
      job.state = { ...job.state, phase: 'image_submitting', transientErrors: 0 }; await save();
      const prediction = await provider.create(MODELS.matting, { image: source, resolution: '' }, '120s');
      if (!prediction.id) throw new Error('Submission has no prediction ID.');
      job.state = { ...job.state, phase: 'image_running', predictionId: prediction.id }; await save(true);
    } else if (job.kind === 'image' && (phase === 'image_running' || phase === 'saving')) {
      const prediction = await provider.get(job.state.predictionId!);
      if (['failed', 'canceled', 'aborted'].includes(prediction.status)) {
        await stop('failed');
      } else if (prediction.status !== 'succeeded') {
        job.state.transientErrors = 0; await save(true);
      } else {
        job.state.phase = 'saving'; await save();
        const output = await provider.file(outputUrl(prediction.output));
        await storeOutput(await images.cutout(output));
      }
    } else { await stop('uncertain'); }
  } catch (error) {
    // POST may have reached the provider: never retry it, even after a timeout.
    if (error instanceof MediaRejected) {
      await clearReviewVideo();
      job!.state.phase = 'review_rejected';
      await stop('failed');
    } else if (job!.state.phase.endsWith('_submitting')) await stop('uncertain');
    else {
      job!.state.transientErrors = (job!.state.transientErrors || 0) + 1;
      if (job!.state.transientErrors >= 6) job!.status = 'uncertain';
      await save(true);
    }
  }
  return jobResponse(job!);
}
