import type { TileArea } from '@volt/world';
import type { Frame, PixelSheet } from '../sprite.ts';
import { tintPalette } from '../tint-palette.ts';
import type { Surface } from './surface.ts';

export type AreaTone = 'brighten' | 'darken';

export interface MarkedArea {
  readonly area: TileArea | undefined;
  readonly tone: AreaTone;
}

interface ToneChange {
  readonly factor: number;
  readonly added: readonly [red: number, green: number, blue: number];
}

const WHITE = 0xffffff;
const FULL_CHANNEL = 0xff;
const ALPHA_MASK = 0xff000000;
const CHANGES: Readonly<Record<AreaTone, ToneChange>> = {
  brighten: { factor: 1.5, added: [0, 20, 20] },
  darken: { factor: 0.55, added: [-10, -10, -10] },
};
const WHITE_FRAME: Frame = {
  sheet: { width: 1, colorIndexes: [0], palette: [0xffffffff] },
  x: 0,
  y: 0,
  width: 1,
  height: 1,
};

const changePixel = (pixel: number, { added, factor }: ToneChange): number =>
  added.reduce((changed, addition, position) => {
    const shift = position * 8;
    const channel = ((pixel >> shift) & FULL_CHANNEL) * factor + addition;
    return changed | (Math.round(Math.min(FULL_CHANNEL, Math.max(0, channel))) << shift);
  }, pixel & ALPHA_MASK);

const changeSheet = (sheet: PixelSheet, tint: number, tone: AreaTone): PixelSheet => ({
  ...sheet,
  palette: Uint32Array.from(tintPalette(sheet.palette, tint), (pixel) => changePixel(pixel, CHANGES[tone])),
});

const changedFrames = new WeakMap<Frame, Map<string, Frame>>();

const changeFrame = (frame: Frame, tint: number, tone: AreaTone): Frame => {
  const key = `${tone} ${tint}`;
  const known = changedFrames.get(frame) ?? new Map<string, Frame>();
  changedFrames.set(frame, known);
  const changed = known.get(key) ?? { ...frame, sheet: changeSheet(frame.sheet, tint, tone) };
  known.set(key, changed);
  return changed;
};

export const changeTone = (surface: Surface, tone: AreaTone): Surface => ({
  ...surface,
  frame: changeFrame(surface.frame ?? WHITE_FRAME, surface.tint, tone),
  tint: WHITE,
});

const listBounds = ({ length = 0, width = 0, x = 0, y = 0 }: Partial<TileArea> = {}): readonly number[] => [
  x,
  y,
  width,
  length,
];

export const isSameMarkedArea = (first: MarkedArea | undefined, second: MarkedArea | undefined): boolean => {
  const bounds = listBounds(second?.area);
  return first?.tone === second?.tone && listBounds(first?.area).every((bound, place) => bound === bounds[place]);
};
