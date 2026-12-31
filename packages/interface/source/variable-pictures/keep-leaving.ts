import type { PicturePile, ShownPicture } from '@volt/world';

export interface PlacedPicture extends ShownPicture {
  readonly leavingSince?: number;
}

export interface PlacedPile extends PicturePile {
  readonly pictures: readonly PlacedPicture[];
}

const NOTHING: readonly PlacedPicture[] = [];

const listLeaving = (
  before: readonly PlacedPicture[],
  now: readonly PlacedPicture[],
  leftUntil: number,
): readonly PlacedPicture[] => {
  const names = new Set(now.map(({ name }) => name));
  return before
    .filter(({ leavingSince = Infinity, name }) => !names.has(name) && leavingSince > leftUntil)
    .map((picture) => (picture.leavingSince === undefined ? { ...picture, leavingSince: performance.now() } : picture));
};

const insertLeaving = (
  before: readonly PlacedPicture[],
  now: readonly PlacedPicture[],
  leaving: readonly PlacedPicture[],
): readonly PlacedPicture[] => {
  const pictures = [...now];
  for (const picture of leaving) {
    pictures.splice(
      before.findIndex(({ name }) => name === picture.name),
      0,
      picture,
    );
  }
  return pictures;
};

export const keepLeaving = (
  before: readonly PlacedPile[],
  piles: readonly PicturePile[],
  leftUntil: number,
): readonly PlacedPile[] => {
  const shown = new Map<string, PlacedPile>(piles.map((pile) => [pile.name, pile]));
  for (const pile of before) {
    const now = shown.get(pile.name)?.pictures ?? NOTHING;
    const leaving = listLeaving(pile.pictures, now, leftUntil);
    if (leaving.length > 0) shown.set(pile.name, { ...pile, pictures: insertLeaving(pile.pictures, now, leaving) });
  }
  return [...shown.values()];
};
