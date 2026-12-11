import { createHash } from 'node:crypto';
import { isPvuvPage, PVUV_OPT_OUT_KEY, pvuvReferrerOrigin } from '@/lib/pvuv';

const headers = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};

export function GET(request: Request) {
  const url = new URL(request.url);
  const path = url.searchParams.get('path') ?? '';
  if (
    process.env.VERCEL_ENV !== 'production' ||
    !isPvuvPage(path) ||
    request.headers.get('sec-gpc') === '1'
  ) {
    return new Response(null, { status: 404, headers });
  }

  const source = pvuvReferrerOrigin(url.searchParams.get('source') ?? '');
  // Give the vendor script only the public path and the source site's origin.
  // It otherwise reads the current URL and referrer, including query strings.
  const bootstrap = `(() => {
    try {
      if (window.parent === window || window.parent.location.origin !== location.origin ||
          navigator.globalPrivacyControl || localStorage.getItem(${JSON.stringify(PVUV_OPT_OUT_KEY)}) === '1') return;
      history.replaceState(null, '', ${JSON.stringify(path)});
      Object.defineProperty(document, 'referrer', { value: ${JSON.stringify(source)} });
    } catch { return; }
    const script = document.createElement('script');
    script.src = 'https://www.pvuv.ai/f.js';
    script.dataset.site = 'AZsVPjdw';
    script.dataset.api = 'https://in.pvuv.ai';
    script.dataset.cookieless = 'always';
    script.dataset.spa = 'false';
    script.dataset.sensors = 'off';
    script.dataset.downloads = 'off';
    script.dataset.exitIntent = 'off';
    document.head.append(script);
  })();`;

  const hash = createHash('sha256').update(bootstrap).digest('base64');
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PVUV page analytics</title><script>${bootstrap}</script></head><body></body></html>`, {
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'sha256-${hash}' https://www.pvuv.ai; connect-src https://in.pvuv.ai; frame-ancestors 'self'; base-uri 'none'; form-action 'none'`,
    },
  });
}
