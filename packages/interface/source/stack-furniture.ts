import { findStackKey, type OwnedFurniture } from '@volt/world';

export interface FurnitureStack {
  readonly key: string;
  readonly top: OwnedFurniture;
  readonly furniture: readonly OwnedFurniture[];
}

const NOTHING_TAKEN: ReadonlySet<number> = new Set();

export const stackFurniture = (
  furniture: Iterable<OwnedFurniture>,
  takenIds = NOTHING_TAKEN,
): readonly FurnitureStack[] =>
  Map.groupBy(furniture, findStackKey)
    .entries()
    .flatMap(([key, stacked]) => {
      const free = stacked.filter(({ id }) => !takenIds.has(id));
      const top = free[0] ?? stacked[0];
      return top ? [{ key, top, furniture: free }] : [];
    })
    .toArray();
