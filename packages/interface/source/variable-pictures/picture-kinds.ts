import type { ShownPicture } from '@volt/world';
import type { Motion } from './ease-amount.ts';
import { nameIcon } from './frame-icon.ts';
import type { PictureArt } from './layers.ts';
import { findBarDesign, listBarArt, paintBar, placeStripes } from './paint-bar.ts';
import { countHearts, listHeartArt, listHeartsArt, paintHeart, paintHearts } from './paint-hearts.ts';
import { listLevelArt, paintLevel } from './paint-level.ts';
import { listNumberArt, paintNumber } from './paint-number.ts';
import type { ShownAmount } from './picture-color.ts';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';
import { readFilledPart } from './picture-range.ts';

export interface PictureKind {
  readonly motion: Motion;
  readonly listArt: (shown: ShownPicture) => readonly string[];
  readonly readTarget: (shown: ShownPicture) => number;
  readonly readAmount: (value: number, shown: ShownPicture) => ShownAmount;
  readonly paint: (toPaint: PictureToPaint) => PaintedContent;
}

const BAR_MOTION: Motion = { gain: 1e-5, brake: 8e-6, fastest: 0.003 };

const readPart = (filled: number): ShownAmount => ({ level: 0, filled });

const BAR: PictureKind = {
  motion: BAR_MOTION,
  listArt: ({ picture }) => listBarArt(findBarDesign(picture.shape), picture),
  readTarget: readFilledPart,
  readAmount: readPart,
  paint: (toPaint) => {
    const design = findBarDesign(toPaint.shown.picture.shape);
    return { layer: paintBar(design, toPaint), stripes: placeStripes(design, toPaint) };
  },
};

const HEART: PictureKind = { ...BAR, listArt: listHeartArt, paint: paintHeart };

const HEARTS: PictureKind = {
  motion: { gain: 1e-4, brake: 1e-4, fastest: 0.015 },
  listArt: listHeartsArt,
  readTarget: countHearts,
  readAmount: (level, shown) => ({ level, filled: readFilledPart(shown) }),
  paint: paintHearts,
};

const MOST_MOVING_LEVELS = 10;

const readLevel = ({ options }: ShownPicture): number =>
  Math.max(0, Math.trunc(Number(options.get('current_level')) || 0));

const hasLastLevel = (shown: ShownPicture): boolean =>
  readFilledPart(shown) === 1 && shown.options.get('is_maxed') === 'true';

const LEVEL: PictureKind = {
  motion: { gain: 8e-6, brake: 6e-6, fastest: 0.02, furthest: MOST_MOVING_LEVELS },
  listArt: listLevelArt,
  readTarget: (shown) => readLevel(shown) + (hasLastLevel(shown) ? 0 : readFilledPart(shown)),
  readAmount: (value, shown) => {
    if (value === LEVEL.readTarget(shown)) return { level: readLevel(shown), filled: readFilledPart(shown) };
    const level = Math.floor(value);
    return { level, filled: value - level };
  },
  paint: paintLevel,
};

const NUMBER: PictureKind = {
  ...BAR,
  listArt: listNumberArt,
  readTarget: () => 0,
  paint: paintNumber,
};

const KINDS: ReadonlyMap<number, PictureKind> = new Map([
  [11, HEART],
  [12, HEARTS],
  [20, LEVEL],
  [21, LEVEL],
  [200, NUMBER],
  [201, NUMBER],
]);

export const findPictureKind = (shape: number): PictureKind => KINDS.get(shape) ?? BAR;

export const listPictureArt = (shown: ShownPicture): readonly string[] => {
  const icon = nameIcon(shown);
  return [...findPictureKind(shown.picture.shape).listArt(shown), ...(icon ? [icon] : [])];
};

export const hasWholeArt = (shown: ShownPicture, art: PictureArt): boolean =>
  findPictureKind(shown.picture.shape)
    .listArt(shown)
    .every((name) => art.has(name));
