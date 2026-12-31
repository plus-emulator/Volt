import type { Billboard } from '@volt/world';
import { LARGEST_INTEGER, SMALLEST_INTEGER } from '../integer-limits.ts';

export const BILLBOARD_KEYS = ['imageUrl', 'clickUrl', 'offsetX', 'offsetY', 'offsetZ', 'scale', 'alpha'] as const;

export type BillboardKey = (typeof BILLBOARD_KEYS)[number];
export type BillboardTexts = Readonly<Record<BillboardKey, string>>;

interface Measure {
  readonly least: number;
  readonly most: number;
  readonly usual: number;
}

const PERCENT = 100;
const WHOLE_NUMBER = /^[+-]?\d+$/;
const PLACE: Measure = { least: -10_000, most: 10_000, usual: 0 };
const DEPTH: Measure = { least: SMALLEST_INTEGER, most: LARGEST_INTEGER, usual: 0 };
const SCALE: Measure = { least: 10, most: 500, usual: PERCENT };
const OPACITY: Measure = { least: 0, most: PERCENT, usual: PERCENT };

const fitMeasure = (text: string, stored: number, { least, most, usual }: Measure): number => {
  const written = text.trim();
  if (written === '') return usual;
  return WHOLE_NUMBER.test(written) ? Math.min(most, Math.max(least, Number(written))) : stored;
};

export const writeBillboardTexts = (billboard: Billboard): BillboardTexts => ({
  imageUrl: billboard.imageUrl.replace(/^http:/, 'https:'),
  clickUrl: billboard.linkUrl,
  offsetX: String(billboard.offsetX),
  offsetY: String(billboard.offsetY),
  offsetZ: String(billboard.offsetZ),
  scale: String(Math.round(billboard.scale * PERCENT)),
  alpha: String(Math.round(billboard.opacity * PERCENT)),
});

export const readBillboardTexts = (texts: BillboardTexts, stored: Billboard): Billboard => ({
  ...stored,
  imageUrl: texts.imageUrl.trim(),
  linkUrl: texts.clickUrl.trim(),
  offsetX: fitMeasure(texts.offsetX, stored.offsetX, PLACE),
  offsetY: fitMeasure(texts.offsetY, stored.offsetY, PLACE),
  offsetZ: fitMeasure(texts.offsetZ, stored.offsetZ, DEPTH),
  scale: fitMeasure(texts.scale, stored.scale * PERCENT, SCALE) / PERCENT,
  opacity: fitMeasure(texts.alpha, stored.opacity * PERCENT, OPACITY) / PERCENT,
});
