import { findStackKey, type OwnedFurniture } from '@volt/world';

export interface FurnitureStack {
  readonly key: string;
  readonly top: OwnedFurniture;
  readonly furniture: readonly OwnedFurniture[];
}

export const stackFurniture = (furniture: Iterable<OwnedFurniture>): readonly FurnitureStack[] =>
  Map.groupBy(furniture, findStackKey)
    .entries()
    .flatMap(([key, stacked]) => (stacked[0] ? [{ key, top: stacked[0], furniture: stacked }] : []))
    .toArray();
