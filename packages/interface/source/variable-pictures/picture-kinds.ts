import type { ShownPicture } from '@volt/world';
import { BarMotion } from './bar-motion.ts';
import { nameIcon } from './frame-icon.ts';
import { HeartsMotion } from './hearts-motion.ts';
import type { PictureArt } from './layers.ts';
import { LevelMotion } from './level-motion.ts';
import { findBarDesign, listBarArt, paintBar, placeStripes } from './paint-bar.ts';
import { listHeartArt, listHeartsArt, paintHeart, paintHearts } from './paint-hearts.ts';
import { listLevelArt, paintLevel } from './paint-level.ts';
import { listNumberArt, paintNumber } from './paint-number.ts';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';
import type { PictureMotion } from './picture-motion.ts';
import { StillMotion } from './still-motion.ts';

export interface PictureKind {
  readonly listArt: (shown: ShownPicture) => readonly string[];
  readonly startMotion: (shown: ShownPicture, now: number) => PictureMotion;
  readonly paint: (toPaint: PictureToPaint) => PaintedContent;
}

const startBar = (shown: ShownPicture, now: number): PictureMotion => new BarMotion(shown, now);

const BAR: PictureKind = {
  listArt: ({ picture }) => listBarArt(findBarDesign(picture.shape), picture),
  startMotion: startBar,
  paint: (toPaint) => {
    const design = findBarDesign(toPaint.shown.picture.shape);
    return { layer: paintBar(design, toPaint), stripes: placeStripes(design, toPaint) };
  },
};

const HEART: PictureKind = { listArt: listHeartArt, startMotion: startBar, paint: paintHeart };

const HEARTS: PictureKind = {
  listArt: listHeartsArt,
  startMotion: (shown, now) => new HeartsMotion(shown, now),
  paint: paintHearts,
};

const LEVEL: PictureKind = {
  listArt: listLevelArt,
  startMotion: (shown, now) => new LevelMotion(shown, now),
  paint: paintLevel,
};

const NUMBER: PictureKind = {
  listArt: listNumberArt,
  startMotion: (shown) => new StillMotion(shown),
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
