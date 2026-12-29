import { choose, type Random } from './random.ts';

interface GarmentRange {
  readonly type: string;
  readonly ids: readonly number[];
  readonly firstColorId: number;
  readonly colorCount: number;
}

const GARMENT_RANGES: readonly GarmentRange[] = [
  { type: 'hd', ids: [180, 600], firstColorId: 1, colorCount: 14 },
  { type: 'hr', ids: [100, 115, 125, 165, 170, 500, 515, 545], firstColorId: 31, colorCount: 15 },
  { type: 'ch', ids: [210, 215, 225, 230, 235, 240, 255, 630, 635, 645, 665], firstColorId: 62, colorCount: 31 },
  { type: 'lg', ids: [270, 275, 280, 285, 695, 700, 710, 716], firstColorId: 62, colorCount: 31 },
  { type: 'sh', ids: [290, 295, 300, 305, 725, 735], firstColorId: 62, colorCount: 31 },
];

export const chooseFigure = (random: Random): string =>
  GARMENT_RANGES.map(
    ({ colorCount, firstColorId, ids, type }) =>
      `${type}-${choose(random, ids)}-${firstColorId + Math.floor(random() * colorCount)}`,
  ).join('.');
