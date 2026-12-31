import type { ShownPicture } from '@volt/world';
import { LARGE } from './bar-design.ts';
import { drawBlended, type Layer, paintLayer, tintLayer } from './layers.ts';
import { findPictureColor, isMetallic } from './picture-color.ts';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';
import { readRange } from './picture-range.ts';

const MOST_ROWS = 20;
const COLUMN_GAP = 1;
const ROW_GAP = 3;
const HEART_INSET = 2;
const FILL_EDGE = '#cccccc';

const countInRow = ({ picture }: ShownPicture): number => (picture.size === LARGE ? 5 : 3);

export const countHearts = (shown: ShownPicture): number => {
  const [lowest, highest] = readRange(shown);
  const most = countInRow(shown) * MOST_ROWS;
  return Math.max(0, Math.min(Number(shown.value - lowest), Number(highest - lowest), most));
};

const listShades = (shown: ShownPicture): readonly string[] => {
  const kind = isMetallic(shown.picture) ? '_metallic' : '';
  return [...(kind ? ['metallic'] : []), `darkening${kind}`, `lighting${kind}`];
};

export const listHeartsArt = (shown: ShownPicture): readonly string[] =>
  ['background', ...listShades(shown)].map((layer) => `stacked_health_points_${layer}`);

export const listHeartArt = (shown: ShownPicture): readonly string[] =>
  ['background', 'bar', 'mask', ...listShades(shown)].map((layer) => `masked_heart_fill_${layer}`);

const shadeHeart = (context: CanvasRenderingContext2D, { art, shown }: PictureToPaint, prefix: string): void => {
  for (const name of listShades(shown)) {
    const layer = art.get(`${prefix}_${name}`);
    if (!layer) continue;
    drawBlended(context, name.startsWith('darkening') ? 'multiply' : 'lighter', () => context.drawImage(layer, 0, 0));
  }
};

const paintSmallHeart = (background: Layer, toPaint: PictureToPaint): HTMLCanvasElement =>
  paintLayer(background, (context) => {
    context.drawImage(tintLayer(background, findPictureColor(toPaint.shown, toPaint.amount)), 0, 0);
    shadeHeart(context, toPaint, 'stacked_health_points');
  });

export const paintHearts = (toPaint: PictureToPaint): PaintedContent => {
  const { amount, art, shown } = toPaint;
  const background = art.get('stacked_health_points_background');
  if (!background) return { layer: paintLayer({ width: 0, height: 0 }, () => undefined) };
  const heart = paintSmallHeart(background, toPaint);
  const count = Math.ceil(amount.level);
  const inRow = countInRow(shown);
  const columns = Math.max(1, Math.min(inRow, count));
  const rows = Math.max(1, Math.ceil(count / inRow));
  const size = {
    width: columns * (heart.width + COLUMN_GAP) - COLUMN_GAP,
    height: rows * (heart.height + ROW_GAP) - ROW_GAP,
  };
  const layer = paintLayer(size, (context) => {
    for (let position = 0; position < count; position += 1) {
      const row = rows - 1 - Math.floor(position / inRow);
      context.globalAlpha = Math.min(1, amount.level - position);
      context.drawImage(heart, (position % inRow) * (heart.width + COLUMN_GAP), row * (heart.height + ROW_GAP));
    }
  });
  return { layer };
};

const paintEdge = (mask: Layer): HTMLCanvasElement =>
  paintLayer(mask, (context) => {
    context.drawImage(mask, 0, 0);
    for (const [blending, color] of [
      ['difference', '#ffffff'],
      ['lighter', FILL_EDGE],
    ] as const) {
      drawBlended(context, blending, () => {
        context.fillStyle = color;
        context.fillRect(0, 0, mask.width, mask.height);
      });
    }
  });

export const paintHeart = (toPaint: PictureToPaint): PaintedContent => {
  const { amount, art, shown } = toPaint;
  const background = art.get('masked_heart_fill_background');
  const bar = art.get('masked_heart_fill_bar');
  const mask = art.get('masked_heart_fill_mask');
  if (!(background && bar && mask)) return { layer: paintLayer({ width: 0, height: 0 }, () => undefined) };
  const filledWidth = Math.trunc((background.width - 2 * HEART_INSET) * amount.filled);
  const end = HEART_INSET + filledWidth;
  const fill = paintLayer({ width: end, height: background.height }, (context) => {
    context.drawImage(tintLayer(bar, findPictureColor(shown, amount)), 0, 0);
    const height = background.height - 2 * HEART_INSET;
    drawBlended(context, 'multiply', () =>
      context.drawImage(paintEdge(mask), end - 1, HEART_INSET, 1, height, end - 1, HEART_INSET, 1, height),
    );
    drawBlended(context, 'destination-in', () => context.drawImage(bar, 0, 0));
    shadeHeart(context, toPaint, 'masked_heart_fill');
    context.clearRect(0, 0, HEART_INSET, background.height);
  });
  const layer = paintLayer(background, (context) => {
    context.drawImage(background, 0, 0);
    if (filledWidth > 0) context.drawImage(fill, 0, 0);
  });
  return { layer };
};
