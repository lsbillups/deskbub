'use client';

import { useSyncExternalStore, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isPvuvPage, PVUV_OPT_OUT_KEY, pvuvReferrerOrigin } from '@/lib/pvuv';

const preferenceEvent = 'deskbub:pvuv-preference';

function subscribe(onChange: () => void) {
  window.addEventListener(preferenceEvent, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(preferenceEvent, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function preference() {
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
    return 'browser-off';
  }
  try {
    return localStorage.getItem(PVUV_OPT_OUT_KEY) === '1' ? 'off' : 'on';
  } catch {
    return 'unavailable';
  }
}

function serverPreference() {
  return 'loading';
}

export function PvuvAnalytics() {
  const pathname = usePathname();
  const setting = useSyncExternalStore(subscribe, preference, serverPreference);

  if (setting !== 'on' || !pathname || !isPvuvPage(pathname) || location.origin !== 'https://deskbub.com') {
    return null;
  }

  const params = new URLSearchParams({ path: pathname });
  const initialPage = performance.getEntriesByType('navigation')[0];
  if (initialPage && new URL(initialPage.name).pathname === pathname) {
    const source = pvuvReferrerOrigin(document.referrer);
    if (source) params.set('source', source);
  }

  return (
    <iframe
      key={pathname}
      src={`/pvuv-frame?${params}`}
      title="PVUV page analytics"
      hidden
      referrerPolicy="no-referrer"
    />
  );
}

export function PvuvPreference() {
  const setting = useSyncExternalStore(subscribe, preference, serverPreference);
  const [error, setError] = useState(false);
  const canChange = setting === 'on' || setting === 'off';
  const status = {
    on: 'PVUV analytics is on in this browser.',
    off: 'PVUV analytics is off in this browser.',
    'browser-off': 'PVUV analytics is off because your browser sends Global Privacy Control.',
    unavailable: 'PVUV analytics is off because this browser blocks saving your preference.',
    loading: 'Loading your analytics preference…',
  }[setting];

  function toggle() {
    try {
      if (setting === 'on') {
        localStorage.setItem(PVUV_OPT_OUT_KEY, '1');
      } else {
        localStorage.removeItem(PVUV_OPT_OUT_KEY);
      }
      setError(false);
      window.dispatchEvent(new Event(preferenceEvent));
    } catch {
      setError(true);
    }
  }

  return (
    <div className="my-4 rounded-xl border border-text-primary/15 bg-white p-4">
      <p role="status">{status}</p>
      {canChange && (
        <button
          type="button"
          className="mt-2 cursor-pointer rounded-lg border border-text-primary px-3 py-2 font-semibold text-text-primary hover:bg-cream"
          onClick={toggle}
        >
          {setting === 'on' ? 'Turn off PVUV analytics' : 'Turn on PVUV analytics'}
        </button>
      )}
      {error && <p role="alert">Your preference could not be saved. Please try again.</p>}
    </div>
  );
}
