import type { ShownPicture } from '@volt/world';
import { drawBlended, drawStrip, type Layer } from './layers.ts';
import { findBarDesign, listBarArt, paintBar, placeStripes } from './paint-bar.ts';
import { findPictureColor, isMetallic, type ShownAmount } from './picture-color.ts';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';
import { paintPoints } from './paint-points.ts';
import { MINI } from './smooth-bars.ts';

const LEVEL_WITH_POINTS = 21;
const BADGE_SIZE = 21;
const BADGE_END = 10;
const DIGIT_WIDTH = 8;
const DIGIT_TOP = 5;
const BAR_OVERLAP = 3;
const BADGE_ART = ['background', 'frame', 'darkening', 'lighting'];
const SHADES = new Set(['darkening', 'lighting']);
const NUMBERS = 'numbers_large';
const SMALL_NUMBERS = 'numbers_small';

const DETAILS = {
  height: 29,
  badgeX: 5,
  badgeY: 4,
  gap: 3,
  end: 6,
  barY: 19,
  textY: 7,
};

const hasPoints = (shape: number): boolean => shape === LEVEL_WITH_POINTS;

const nameArt = (shape: number): string => (hasPoints(shape) ? 'level_details' : 'level_with_progress');

const nameShade = (layer: string, isShiny: boolean): string =>
  isShiny && SHADES.has(layer) ? `${layer}_metallic` : layer;

const findDesign = ({ picture }: ShownPicture) =>
  hasPoints(picture.shape) ? MINI : findBarDesign(Number(picture.options.get('sub_renderer')));

export const listLevelArt = (shown: ShownPicture): readonly string[] => {
  const { picture } = shown;
  const badge = BADGE_ART.map((layer) => nameShade(layer, isMetallic(picture)));
  return [
    ...badge.map((layer) => `${nameArt(picture.shape)}_${layer}`),
    ...listBarArt(findDesign(shown), picture),
    NUMBERS,
    ...(hasPoints(picture.shape) ? [SMALL_NUMBERS] : []),
  ];
};

const findBadgeLayer = ({ art, shelf, shown: { picture } }: PictureToPaint, part: string): Layer | undefined => {
  const name = `${nameArt(picture.shape)}_${nameShade(part, isMetallic(picture))}`;
  const layer = art.get(name);
  if (!layer || layer.width <= BADGE_SIZE) return layer;
  return shelf.keep(part, name, {
    size: { width: BADGE_SIZE, height: BADGE_SIZE },
    paint: (context) => context.drawImage(layer, -DETAILS.badgeX, -DETAILS.badgeY),
  });
};

const paintDigits = (context: CanvasRenderingContext2D, numbers: Layer | undefined, digits: string): void => {
  if (!numbers) return;
  const start = digits.length === 1 ? 7 : 6;
  for (const [position, digit] of digits.split('').entries()) {
    const from = Number(digit) * DIGIT_WIDTH;
    const to = start + position * DIGIT_WIDTH;
    context.drawImage(numbers, from, 0, DIGIT_WIDTH, numbers.height, to, DIGIT_TOP, DIGIT_WIDTH, numbers.height);
  }
};

const measureBadge = ({ level }: ShownAmount): number => {
  const { length } = String(level);
  return length === 1 ? BADGE_SIZE : 11 + length * DIGIT_WIDTH;
};

const paintBadge = (context: CanvasRenderingContext2D, toPaint: PictureToPaint): void => {
  const { amount, art, shelf, shown } = toPaint;
  const strip = { x: 0, y: 0, width: measureBadge(amount), start: BADGE_END, end: BADGE_END };
  const find = (part: string) => findBadgeLayer(toPaint, part);
  const frame = find('frame');
  if (!hasPoints(shown.picture.shape)) drawStrip(context, find('background'), strip);
  drawStrip(context, frame, strip);
  drawStrip(context, frame && shelf.tint('frame', frame, findPictureColor(shown, amount)), strip);
  paintDigits(context, art.get(NUMBERS), String(amount.level));
  drawBlended(context, 'multiply', () => drawStrip(context, find('darkening'), strip));
  drawBlended(context, 'lighter', () => drawStrip(context, find('lighting'), strip));
};

const paintLevelBar = (toPaint: PictureToPaint): Layer => paintBar(findDesign(toPaint.shown), toPaint);

const paintDetails = (toPaint: PictureToPaint): Layer => {
  const { art, shelf } = toPaint;
  const bar = paintLevelBar(toPaint);
  const barX = DETAILS.badgeX + measureBadge(toPaint.amount) + DETAILS.gap;
  const width = barX + bar.width + DETAILS.end;
  const start = DETAILS.badgeX + BADGE_SIZE + DETAILS.gap;
  return shelf.repaint('details', { width, height: DETAILS.height }, (context) => {
    const points = paintPoints(art.get(SMALL_NUMBERS), toPaint, bar.width);
    drawStrip(context, art.get('level_details_background'), { x: 0, y: 0, width, start, end: DETAILS.end });
    context.drawImage(bar, barX, DETAILS.barY);
    if (points) context.drawImage(points, barX + Math.trunc((bar.width - points.width) / 2), DETAILS.textY);
    context.translate(DETAILS.badgeX, DETAILS.badgeY);
    paintBadge(context, toPaint);
  });
};

export const paintLevel = (toPaint: PictureToPaint): PaintedContent => {
  if (hasPoints(toPaint.shown.picture.shape)) return { layer: paintDetails(toPaint) };
  const bar = paintLevelBar(toPaint);
  const height = Math.max(BADGE_SIZE, bar.height);
  const x = measureBadge(toPaint.amount) - BAR_OVERLAP;
  const y = Math.trunc((height - bar.height) / 2);
  const stripes = placeStripes(findDesign(toPaint.shown), toPaint);
  return {
    layer: toPaint.shelf.repaint('level', { width: x + bar.width, height }, (context) => {
      context.drawImage(bar, x, y);
      paintBadge(context, toPaint);
    }),
    stripes: stripes && { ...stripes, x: stripes.x + x, y: stripes.y + y },
  };
};
