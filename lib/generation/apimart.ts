import { downloadMedia } from './media';

export const WAN_MODEL = 'wan3.0-video';
export type ApimartModel = typeof WAN_MODEL;
const api = 'https://api.apimart.ai/v1';
const validId = /^[A-Za-z0-9_-]{1,180}$/;
const pending = new Set(['submitted', 'pending', 'queued', 'processing', 'running', 'in_progress']);
const failed = new Set(['failed', 'cancelled', 'canceled', 'aborted']);

function httpsMedia(value: unknown): URL {
  if (typeof value !== 'string') throw new Error('APIMart did not return a media URL.');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    throw new Error('APIMart returned an invalid media URL.');
  }
  return url;
}

export class ApimartVideo {
  readonly model: ApimartModel = WAN_MODEL;

  constructor(private key: string, private outputHosts: ReadonlySet<string>,
    private fetcher: typeof fetch = fetch) {
    if (!key) throw new Error('APIMart is not configured.');
  }

  private async request(path: string, options: RequestInit = {}, timeoutMs = 25_000) {
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${this.key}`);
    const response = await this.fetcher(api + path, {
      ...options, headers, redirect: 'error', signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`APIMart responded with HTTP ${response.status}.`);
    return response.json();
  }

  async reviewFrame(jpeg: Buffer): Promise<boolean> {
    const model = 'omni-moderation-latest';
    if (jpeg.length > 2 * 1024 * 1024 || jpeg[0] !== 0xff || jpeg[1] !== 0xd8) {
      throw new Error('A bounded JPEG is required for content review.');
    }
    const response = await this.request('/moderations', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, stream: false, input: [{
        type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpeg.toString('base64')}` },
      }] }),
    }, 15_000);
    const decision = response?.results?.[0];
    if (response?.model !== model || typeof response?.id !== 'string' || !response.id ||
        !Array.isArray(response.results) || response.results.length !== 1 ||
        typeof decision?.flagged !== 'boolean' || typeof decision?.categories?.sexual !== 'boolean') {
      throw new Error('APIMart did not return an explicit image review decision.');
    }
    return decision.flagged || decision.categories.sexual;
  }

  async submit(greenPng: Buffer, prompt: string, jobId: string): Promise<string> {
    if (!validId.test(jobId) || !prompt.trim() || !greenPng.length || greenPng.length > 10 * 1024 * 1024) {
      throw new Error('Invalid video generation input.');
    }
    const form = new FormData();
    form.set('file', new Blob([new Uint8Array(greenPng)], { type: 'image/png' }), 'first-frame.png');
    const uploaded = await this.request('/uploads/images?retention_days=3', { method: 'POST', body: form });
    const image = httpsMedia(uploaded?.url);
    const input = {
      model: this.model, prompt, duration: 5, seed: 73113, resolution: '720P', size: '1:1', image_urls: [image.href],
      audio: false, prompt_extend: false, nsfw_check: true,
    };
    const response = await this.request('/videos/generations', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Ai-trace-id': jobId },
      body: JSON.stringify(input),
    });
    const taskId = response?.data?.[0]?.task_id;
    if (response?.code !== 200 || typeof taskId !== 'string' || !validId.test(taskId)) {
      throw new Error('APIMart did not return an accepted task ID.');
    }
    return taskId;
  }

  async get(taskId: string): Promise<{ status: 'pending' | 'failed' } | { status: 'completed'; url: string }> {
    if (!validId.test(taskId)) throw new Error('Invalid APIMart task ID.');
    const response = await this.request('/tasks/' + taskId);
    const task = response?.data;
    if (response?.code !== 200 || task?.id !== taskId) throw new Error('APIMart returned a different or invalid task.');
    if (pending.has(task.status)) return { status: 'pending' };
    if (failed.has(task.status)) return { status: 'failed' };
    if (task.status !== 'completed') throw new Error('APIMart returned an unknown task status.');
    const url = httpsMedia(task.result?.videos?.[0]?.url?.[0]);
    if (!this.outputHosts.has(url.hostname)) throw new Error('The APIMart result host is not allowed.');
    return { status: 'completed', url: url.href };
  }

  download(url: string): Promise<Buffer> {
    const media = httpsMedia(url);
    if (!this.outputHosts.has(media.hostname)) throw new Error('The APIMart result host is not allowed.');
    return downloadMedia(media.href, undefined, this.fetcher);
  }
}
