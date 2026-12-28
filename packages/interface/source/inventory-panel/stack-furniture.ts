import { findStackKey, type OwnedFurniture } from '@volt/world';

export interface FurnitureStack {
  readonly key: string;
  readonly top: OwnedFurniture;
  readonly size: number;
}

export const stackFurniture = (furniture: Iterable<OwnedFurniture>): readonly FurnitureStack[] =>
  Map.groupBy(furniture, findStackKey)
    .entries()
    .flatMap(([key, [top, ...others]]) => (top ? [{ key, top, size: others.length + 1 }] : []))
    .toArray();
