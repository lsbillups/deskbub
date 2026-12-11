import { assertCheckoutAllowed } from '../runtime-safety';
import { ApimartVideo } from './apimart';

export function generationProvider() {
  assertCheckoutAllowed();
  const { APIMART_API_KEY, REPLICATE_API_TOKEN } = process.env;
  if (!APIMART_API_KEY || !REPLICATE_API_TOKEN) throw new Error('Pet generation is unavailable.');
  // The Wan tasks in rehearsal actually returned this HTTPS media host.
  // Keep the same exact allowlist on result reads and reject redirects.
  return new ApimartVideo(APIMART_API_KEY, new Set(['getapib.org']));
}
