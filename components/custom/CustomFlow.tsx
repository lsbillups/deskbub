'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { clearCustomDraft, loadCustomDraft, saveCustomDraft } from '@/lib/custom-draft';
import type { Plan } from '@/lib/pricing';
import styles from './CustomFlow.module.css';

const CustomPetWorkspace = dynamic(() => import('./CustomPetWorkspace'), {
  loading: () => <p role="status" className="text-center text-text-secondary">Loading your saved pet workspace…</p>,
});

function persist(files: File[], plan: Plan, ownerId: string | null) {
  return saveCustomDraft({ files, plan, savedAt: Date.now(), ownerId });
}
const subscribeLocation = (notify: () => void) => {
  window.addEventListener('popstate', notify);
  return () => window.removeEventListener('popstate', notify);
};
const paymentSnapshot = () => new URLSearchParams(window.location.search).get('upgraded') === 'true';

export default function CustomFlow() {
  const { isLoaded, isSignedIn, user } = useUser();
  return <CustomFlowSession key={isLoaded ? user?.id || 'anonymous' : 'loading'} isLoaded={isLoaded} isSignedIn={!!isSignedIn} userId={user?.id} />;
}

function CustomFlowSession({ isLoaded, isSignedIn, userId }: { isLoaded: boolean; isSignedIn: boolean; userId?: string }) {
  const [plan, setPlan] = useState<Plan>('plus');
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [account, setAccount] = useState<'loading' | 'free' | 'paid' | 'error'>(isSignedIn ? 'loading' : 'free');
  const [attempt, setAttempt] = useState(0);
  const [restored, setRestored] = useState(false);
  const paymentReturn = useSyncExternalStore(subscribeLocation, paymentSnapshot, () => false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const updateFiles = useCallback((next: File[]) => {
    setFiles(next);
    setUrls(next.map(file => URL.createObjectURL(file)));
  }, []);
  useEffect(() => () => urls.forEach(url => URL.revokeObjectURL(url)), [urls]);

  useEffect(() => {
    if (!isLoaded) return;
    let canceled = false;
    loadCustomDraft(userId).then(draft => {
      if (!draft || canceled) return;
      if (!canceled) { setPlan(draft.plan); updateFiles(draft.files); }
    }).catch(err => { if (!canceled) setError(err.message); })
      .finally(() => { if (!canceled) setRestored(true); });
    return () => { canceled = true; };
  }, [isLoaded, userId, updateFiles]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) return;
    const controller = new AbortController();
    fetch('/api/check-subscription', { cache: 'no-store', signal: controller.signal }).then(async response => {
      const data = await response.json();
      if (!response.ok || !['free', 'basic', 'plus'].includes(data.tier)) throw new Error('Your account could not be loaded. Please retry.');
      setAccount(data.tier === 'free' ? 'free' : 'paid');
    }).catch(err => { if (!controller.signal.aborted) { setAccount('error'); setError(err.message); } });
    return () => controller.abort();
  }, [isLoaded, isSignedIn, userId, attempt]);

  // A successful checkout redirect can arrive before its verified webhook.
  // Never ask the visitor to pay again while that payment is being confirmed.
  useEffect(() => {
    if (!paymentReturn || !isSignedIn || account !== 'free' || attempt >= 10) return;
    const timer = window.setTimeout(() => { setAccount('loading'); setAttempt(value => value + 1); }, 3000);
    return () => window.clearTimeout(timer);
  }, [paymentReturn, isSignedIn, account, attempt]);

  async function select(selected: File[]) {
    setError('');
    if (!selected.length || busy) return;
    const nextFiles = [...files, ...selected];
    const limit = plan === 'plus' ? 5 : 1;
    if (nextFiles.length > limit) {
      setError(plan === 'plus' ? 'Plus fits up to five photos. Remove a photo or add fewer at once.' : 'Basic includes one photo. Choose Plus to add more.');
      return;
    }
    if (selected.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024 || !file.size)) {
      setError('Choose JPG, PNG or WebP photos, each under 10 MB.'); return;
    }
    setBusy(true);
    try {
      await persist(nextFiles, plan, userId || null);
      updateFiles(nextFiles);
    }
    catch (err) { setError(err instanceof Error ? err.message : 'Please allow browser storage and try again.'); }
    finally { setBusy(false); }
  }

  async function removePhoto(index: number) {
    const next = files.filter((_, i) => i !== index);
    setBusy(true);
    setError('');
    try {
      if (next.length) await persist(next, plan, userId || null);
      else await clearCustomDraft(userId);
      updateFiles(next);
    } catch { setError('Could not remove this photo. Please try again.'); }
    finally { setBusy(false); }
  }

  async function choosePlan(next: Plan) {
    setError('');
    setBusy(true);
    try { await persist(files, next, userId || null); setPlan(next); }
    catch (err) { setError(err instanceof Error ? err.message : 'Please try again.'); }
    finally { setBusy(false); }
  }

  async function continueFlow() {
    if (busy || !files.length || paymentReturn) return;
    setBusy(true); setError('');
    try {
      await persist(files, plan, userId || null);
      if (!isSignedIn) {
        window.location.assign('/sign-in?redirect_url=' + encodeURIComponent('/custom-desktop-pet#custom-create'));
        return;
      }
      const response = await fetch('/api/create-checkout-session', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, returnTo: 'custom' }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Checkout could not open. Your photo is saved; please try again.');
      const target = new URL(data.checkoutUrl);
      if (target.protocol !== 'https:' || !['www.creem.io', 'creem.io', 'test.creem.io'].includes(target.hostname)) throw new Error('Checkout could not open. Please contact support.');
      window.location.assign(target.href);
    } catch (err) { setError(err instanceof Error ? err.message : 'Checkout could not open. Please try again.'); }
    finally { setBusy(false); }
  }

  if (isSignedIn && account === 'paid' && restored) return <CustomPetWorkspace embedded initialFiles={files} onDraftFilesChange={async (next, workspacePlan) => {
    if (!userId) throw new Error('Please sign in again before changing your saved photos.');
    if (next.length) await persist(next, workspacePlan, userId);
    else await clearCustomDraft(userId);
    setPlan(workspacePlan); updateFiles(next);
  }} />;

  return <section className={styles.form} aria-label="Desktop pet maker">
    {files.length > 0 && <div className={styles.photoTray}>
      <p aria-live="polite">Your photos · {files.length} of {plan === 'plus' ? 5 : 1}</p>
      <ul>{urls.map((url, index) => <li key={url}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={`Selected photo: ${files[index].name}`} />
        <button type="button" aria-label={`Remove photo ${index + 1}`} disabled={busy} onClick={() => void removePhoto(index)}>×</button>
      </li>)}</ul>
    </div>}
    {files.length < (plan === 'plus' ? 5 : 1) && <label className={styles.photoPicker} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (restored && !busy) void select(Array.from(event.dataTransfer.files)); }}>
      <input type="file" aria-label={files.length ? 'Add more photos' : 'Choose pet photos'} accept="image/jpeg,image/png,image/webp" multiple={plan === 'plus'} disabled={!restored || busy}
        onChange={event => { void select(Array.from(event.target.files || [])); event.target.value = ''; }} />
      <span className={styles.choose}>{files.length ? '+ Add more photos' : 'Choose Pet Photos'}</span>
      <span>{files.length ? 'Select individually or together' : 'Choose or drop photos · JPG, PNG, WebP · Up to 10 MB each'}</span>
    </label>}
    {files.length > 0 && <fieldset className={styles.plans} disabled={busy}>
      <legend>Choose your one-time plan</legend>
      {(['plus', 'basic'] as const).map(value => <label key={value} className={styles.plan}>
        <input type="radio" name="custom-plan" value={value} checked={plan === value} disabled={value === 'basic' && files.length > 1} onChange={() => void choosePlan(value)} />
        <span><strong>{value === 'basic' ? 'Basic' : 'Plus'}</strong><small>{value === 'basic' ? files.length > 1 ? 'Remove extra photos to use Basic' : '1 photo · 1 default action' : '1–5 photos · Up to 8 generations · Keep up to 5 actions'}</small></span>
        <strong>{value === 'basic' ? '$2.99' : '$9.99'}</strong>
      </label>)}
    </fieldset>}
    <p className={styles.note}>Your photos stay in this browser until you start processing them. <a href="#custom-plans">Compare Basic and Plus</a>.</p>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {paymentReturn && <p className={styles.note} role="status">Confirming your purchase. Your photos are saved. If confirmation is delayed, refresh your balance or contact support before paying again.</p>}
    {account === 'error' || paymentReturn ? <button className={styles.primary} type="button" disabled={account === 'loading'} onClick={() => { setError(''); setAccount('loading'); setAttempt(value => value + 1); }}>Refresh purchase status</button> :
      files.length > 0 && <button className={styles.primary} type="button" disabled={!isLoaded || !restored || account === 'loading' || busy} onClick={() => void continueFlow()}>
        {busy ? 'One moment…' : `Continue with ${plan === 'basic' ? 'Basic · $2.99' : 'Plus · $9.99'}`}
      </button>}
    <p className={styles.note}>Already purchased? <Link href="/sign-in?redirect_url=%2Fcustom-desktop-pet%23custom-create">Sign in to continue</Link> with the same account.</p>
  </section>;
}
