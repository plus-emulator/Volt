import type { BadgeKit } from '@volt/world';
import { mergeImages } from '../avatar/merge-images.ts';
import type { SpriteImage } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';

const BADGE_SIZE = 39;
const CELL_SIZE = 13;
const CELLS_PER_ROW = 3;
const SECOND_SYMBOL_SERIES = 100;
const PIECE_CODES = /([bst])(\d{2}(?:\d(?=\d{3}))?)(\d{2})(\d?)/g;
const WHITE = 0xffffff;
const PLAIN_IMAGE = { isFlipped: false, tint: WHITE, alpha: 1, blend: 'normal' } as const;

const EMPTY_BADGE: SpriteImage = {
  ...PLAIN_IMAGE,
  frame: {
    sheet: { width: BADGE_SIZE, colorIndexes: new Uint8Array(BADGE_SIZE ** 2), palette: [0] },
    x: 0,
    y: 0,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
  },
  offsetX: 0,
  offsetY: 0,
};

export type BadgePartAssets = ReadonlyMap<string, SpriteAsset>;

const placeInCell = (cell: number, length: number): number => {
  const centered = Math.floor(CELL_SIZE * cell + (CELL_SIZE - length) / 2);
  return Math.min(Math.max(0, centered), BADGE_SIZE - length);
};

const findPart = (kit: BadgeKit, letter: string | undefined, partNumber: string | undefined) => {
  const codeId = Number(partNumber) + (letter === 't' ? SECOND_SYMBOL_SERIES : 0);
  return (letter === 'b' ? kit.bases : kit.symbols).find((entry) => entry.codeId === codeId);
};

const composePiece = (
  [, letter, partNumber, colorNumber, position]: RegExpExecArray,
  kit: BadgeKit,
  assets: BadgePartAssets,
): readonly SpriteImage[] => {
  const color = kit.partColors.find(({ id }) => id === Number(colorNumber)) ?? kit.partColors[0];
  const [dyed, plain] = (findPart(kit, letter, partNumber)?.images ?? []).map((name) => assets.get(name));
  if (!dyed) return [];
  const cell = Number(position);
  const placed = {
    ...PLAIN_IMAGE,
    offsetX: placeInCell(cell % CELLS_PER_ROW, dyed.frame.width),
    offsetY: placeInCell(Math.floor(cell / CELLS_PER_ROW), dyed.frame.height),
  };
  const dyedImage = { ...placed, frame: dyed.frame, tint: color ? Number.parseInt(color.hexCode, 16) : WHITE };
  return plain ? [dyedImage, { ...placed, frame: plain.frame }] : [dyedImage];
};

export const composeGroupBadge = (code: string, kit: BadgeKit, assets: BadgePartAssets): SpriteImage =>
  mergeImages([EMPTY_BADGE, ...[...code.matchAll(PIECE_CODES)].flatMap((piece) => composePiece(piece, kit, assets))]);
