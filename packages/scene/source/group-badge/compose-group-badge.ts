import type { BadgeKit } from '@volt/world';
import { mergeImages } from '../avatar/merge-images.ts';
import type { SpriteImage } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';

const BADGE_SIZE = 39;
const CELL_SIZE = 13;
const CELLS_PER_ROW = 3;
const SECOND_SYMBOL_SERIES = 100;
const CHANNEL_SHIFTS = [0, 8, 16];
const ALPHA_MASK = 0xff000000;
const PIECE_CODES = /([bst])(\d{2}(?:\d(?=\d{3}))?)(\d{2})(\d?)/g;
const PLAIN_IMAGE = { isFlipped: false, tint: 0xffffff, alpha: 1, blend: 'normal' } as const;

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

const readBlueFirst = (hexCode: string): number => Number.parseInt(hexCode.replace(/(..)(..)(..)/, '$3$2$1'), 16);

const dyePixel = (pixel: number, dye: number): number =>
  CHANNEL_SHIFTS.reduce((dyed, shift) => {
    const channel = (((pixel >> shift) & 0xff) * ((dye >> shift) & 0xff)) >> 8;
    return dyed | (channel << shift);
  }, pixel & ALPHA_MASK) >>> 0;

const dyePalette = (palette: ArrayLike<number>, dye: number): readonly number[] =>
  Array.from(palette, (pixel) => dyePixel(pixel, dye));

const placeInCell = (cell: number, length: number): number => {
  const centered = Math.floor(CELL_SIZE * cell + (CELL_SIZE - length) / 2);
  return Math.min(Math.max(0, centered), BADGE_SIZE - length);
};

const placePart = ({ frame }: SpriteAsset, position: number, dye: number | undefined): SpriteImage => {
  const { palette } = frame.sheet;
  const sheet = dye === undefined ? frame.sheet : { ...frame.sheet, palette: dyePalette(palette, dye) };
  return {
    ...PLAIN_IMAGE,
    frame: { ...frame, sheet },
    offsetX: placeInCell(position % CELLS_PER_ROW, frame.width),
    offsetY: placeInCell(Math.floor(position / CELLS_PER_ROW), frame.height),
  };
};

const composePiece = (
  [, letter, partNumber, colorNumber, position]: RegExpExecArray,
  kit: BadgeKit,
  assets: BadgePartAssets,
): readonly SpriteImage[] => {
  const codeId = Number(partNumber) + (letter === 't' ? SECOND_SYMBOL_SERIES : 0);
  const part = (letter === 'b' ? kit.bases : kit.symbols).find((entry) => entry.codeId === codeId);
  const color = kit.partColors.find(({ id }) => id === Number(colorNumber)) ?? kit.partColors[0];
  return (part?.images ?? []).flatMap((name, index) => {
    const asset = assets.get(name);
    return asset
      ? [placePart(asset, Number(position), index === 0 && color ? readBlueFirst(color.hexCode) : undefined)]
      : [];
  });
};

export const composeGroupBadge = (code: string, kit: BadgeKit, assets: BadgePartAssets): SpriteImage =>
  mergeImages([EMPTY_BADGE, ...[...code.matchAll(PIECE_CODES)].flatMap((piece) => composePiece(piece, kit, assets))]);
