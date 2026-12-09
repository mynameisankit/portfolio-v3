import { cache } from 'react';
import sharp from 'sharp';

const PREVIEW_SIZE = '768';
const PREVIEW_TIMEOUT_MS = 3000;
const NEAR_BLACK = 20;
const MAX_LIT_CHANNEL_FRACTION = 0.02;
const MIN_CONTENT_LIT_FRACTION = 0.25;
const MIN_BAR_FRACTION = 0.025;
const MAX_BAR_FRACTION = 0.25;
const MAX_BAR_DIFFERENCE_FRACTION = 0.03;
const MIN_SAMPLE_ROWS = 2;

export const getLetterboxCrop = cache(async (imageUrl: string, originalHeight: number) => {
  try {
    const preview = new URL(imageUrl);
    if (preview.origin !== 'https://cdn.sanity.io') {
      return;
    }
    preview.searchParams.set('w', PREVIEW_SIZE);
    preview.searchParams.set('h', PREVIEW_SIZE);
    preview.searchParams.set('fit', 'max');
    const response = await fetch(preview, {
      cache: 'force-cache',
      redirect: 'error',
      signal: AbortSignal.timeout(PREVIEW_TIMEOUT_MS),
    });
    if (!response.ok) {
      return;
    }

    const { data, info } = await sharp(Buffer.from(await response.arrayBuffer()))
      .flatten({ background: 'white' })
      .toColourspace('srgb')
      .raw()
      .toBuffer({ resolveWithObject: true });
    const stride = info.width * info.channels;
    const litFractions = Array.from({ length: info.height }, (_, row) => {
      const samples = data.subarray(row * stride, (row + 1) * stride);

      return samples.reduce((lit, channel) => lit + Number(channel > NEAR_BLACK), 0) / stride;
    });
    if (!litFractions.some((fraction) => fraction >= MIN_CONTENT_LIT_FRACTION)) {
      return;
    }

    const top = litFractions.findIndex((fraction) => fraction > MAX_LIT_CHANNEL_FRACTION);
    const lastContentRow = litFractions.findLastIndex(
      (fraction) => fraction > MAX_LIT_CHANNEL_FRACTION,
    );
    const bottom = info.height - lastContentRow - 1;
    const minBar = Math.max(MIN_SAMPLE_ROWS, info.height * MIN_BAR_FRACTION);
    const maxBar = info.height * MAX_BAR_FRACTION;
    const maxDifference = Math.max(MIN_SAMPLE_ROWS, info.height * MAX_BAR_DIFFERENCE_FRACTION);
    if (Math.min(top, bottom) < minBar || Math.max(top, bottom) > maxBar) {
      return;
    }
    if (Math.abs(top - bottom) > maxDifference) {
      return;
    }

    const scale = originalHeight / info.height;
    const topPx = Math.round(top * scale);
    const bottomPx = Math.round(bottom * scale);

    return { top: topPx, height: originalHeight - topPx - bottomPx };
  } catch {
    // The original image can still render if its preview is unavailable or unsupported.
    return;
  }
});
