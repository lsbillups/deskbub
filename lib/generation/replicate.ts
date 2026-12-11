import { downloadMedia, PRIVATE_REVIEW_BUCKET, replicateMediaUrl } from './media';

export const MODELS = {
  photoModeration: '88c3624a13d60bb5ecd0cb215e49e39d2a2135c211bcb94fc801d3def46803c4',
  videoModeration: '42e30b887c047617180fc22b3e7a03a0666e7cc639f22e60bac4be4ec66448ca',
  matting: 'f74986db0355b58403ed20963af156525e2891ea3c2d499bfbfb2a28cd87c5d7',
  chromakey: 'efd0b79b577bcd58ae7d035bce9de5c4659a59e09faafac4d426d61c04249251',
} as const;
export type Prediction = { id: string; status: string; output?: unknown };
export const VIDEO_REVIEW_FRAMES = 32;
export const CHROMAKEY_FILTER = 'format=yuva444p,chromakey=0x12fd10:similarity=0.18:blend=0.08,format=rgba,despill=type=green:mix=0.5:expand=0.05';

export function outputUrl(output: unknown): string {
  if (typeof output === 'string') return replicateMediaUrl(output);
  if (Array.isArray(output)) return outputUrl(output[0]);
  if (output && typeof output === 'object' && 'files' in output) return outputUrl(output.files);
  throw new Error('The media service did not return a usable file.');
}

function reviewMediaSource(url: string) {
  const source = new URL(url);
  const token = source.searchParams.get('token') ?? '';
  if (source.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin ||
      source.protocol !== 'https:' || source.username || source.password || source.hash ||
      !source.pathname.startsWith(`/storage/v1/object/sign/${PRIVATE_REVIEW_BUCKET}/`) ||
      !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) || source.search !== `?token=${token}` ||
      /["'`$\\\s]/.test(source.href)) throw new Error('Invalid staged review video.');
  return source.href;
}

export function chromakeyInput(url: string) {
  return {
    command: `ffmpeg -y -i "${reviewMediaSource(url)}" -an -vf "${CHROMAKEY_FILTER}" -c:v libvpx-vp9 -pix_fmt yuva420p -crf 25 -b:v 0 -auto-alt-ref 0 -deadline good -cpu-used 4 -threads 2 output.webm`,
    output1: 'output.webm',
  };
}

export class PetMediaService {
  constructor(private token: string, private fetcher: typeof fetch = fetch) {}

  private async api(path: string, options: RequestInit = {}): Promise<Prediction> {
    const response = await this.fetcher(`https://api.replicate.com/v1${path}`, {
      ...options, headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json', ...options.headers },
      signal: AbortSignal.timeout(20_000), redirect: 'error',
    });
    if (!response.ok) throw new Error('The media service could not complete the request. No automatic retry was made.');
    return response.json();
  }

  create(version: string, input: Record<string, unknown>, cancelAfter: string): Promise<Prediction> {
    return this.api('/predictions', { method: 'POST', headers: { 'Cancel-After': cancelAfter }, body: JSON.stringify({ version, input }) });
  }

  get(id: string): Promise<Prediction> { return this.api(`/predictions/${encodeURIComponent(id)}`); }

  file(url: string): Promise<Buffer> { return downloadMedia(replicateMediaUrl(url), this.token, this.fetcher); }

  reviewVideo(signedUrl: string): Promise<Prediction> {
    return this.create(MODELS.videoModeration, {
      video: reviewMediaSource(signedUrl), num_frames: VIDEO_REVIEW_FRAMES, threshold_offset: 0, strict_special_care: true,
      return_frames: 'all',
    }, '120s');
  }

}
