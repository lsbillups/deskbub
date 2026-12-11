export const PVUV_OPT_OUT_KEY = 'deskbub-pvuv-opt-out';

const publicPaths = new Set([
  '/', '/blog', '/contact', '/custom-desktop-pet', '/download',
  '/free-desktop-pet', '/pricing', '/privacy', '/refund', '/terms',
]);

export function isPvuvPage(path: string) {
  return publicPaths.has(path) || /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
}

export function pvuvReferrerOrigin(value: string) {
  try {
    const { hostname, origin, protocol } = new URL(value);
    if (protocol === 'https:' && hostname !== 'deskbub.com' && hostname !== 'www.deskbub.com') {
      return origin;
    }
  } catch {
    // Direct visits and invalid referrers have no source.
  }
  return '';
}
