import { outputUrl, VIDEO_REVIEW_FRAMES, type PetMediaService } from './replicate';

function filename(url: string) {
  return decodeURIComponent(new URL(url).pathname.split('/').at(-1) ?? '');
}

export async function reviewFrameUrls(provider: Pick<PetMediaService, 'file'>, output: unknown): Promise<string[]> {
  if (!Array.isArray(output)) throw new Error('Unexpected video review output.');
  const urls = output.map(outputUrl);
  const reports = urls.filter(url => /^video-nsfw-report_[^/]+\.json$/.test(filename(url)));
  if (reports.length !== 1) throw new Error('The video review did not return one report.');
  const report = JSON.parse((await provider.file(reports[0])).toString('utf8'));
  if (typeof report?.nsfw_detected !== 'boolean' || !Number.isInteger(report.flagged_frame_count) ||
      report.flagged_frame_count < 0 || report.nsfw_detected !== (report.flagged_frame_count > 0) ||
      report.sampling_complete !== true || report.checked_frames !== VIDEO_REVIEW_FRAMES) {
    throw new Error('Video review did not finish all requested checks.');
  }
  if (!report.nsfw_detected) return [];
  const frames: { nsfw_detected: boolean; frame_number: number; image_filename: string }[] =
    Array.isArray(report.frames) ? report.frames : [];
  if (frames.length !== VIDEO_REVIEW_FRAMES || frames.some(frame =>
    typeof frame?.nsfw_detected !== 'boolean' || !Number.isSafeInteger(frame.frame_number) || frame.frame_number < 1) ||
    new Set(frames.map(frame => frame.frame_number)).size !== frames.length ||
    frames.filter(frame => frame.nsfw_detected).length !== report.flagged_frame_count) {
    throw new Error('The marked video frames could not be identified.');
  }
  frames.sort((a, b) => a.frame_number - b.frame_number);
  const byName = new Map(urls.map(url => [filename(url), url]));
  const requested = new Set<string>();
  for (const [index, frame] of frames.entries()) {
    if (!frame.nsfw_detected) continue;
    // Use the first review's adjacent samples so the recheck needs no local decoder.
    for (const sample of frames.slice(Math.max(0, index - 1), index + 2)) {
      const url = byName.get(sample.image_filename);
      if (!url || !/\.jpe?g$/i.test(sample.image_filename)) throw new Error('A review screenshot is missing.');
      requested.add(url);
    }
  }
  return [...requested];
}
