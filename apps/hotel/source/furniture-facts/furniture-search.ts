import type { FurnitureDescriber, FurnitureSearch } from '@volt/interface';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';

const MOST_RESULTS = 8;
const FURNITURE_KINDS = ['floor', 'wall'] as const;

export const createFurnitureSearch = (names: FurnitureNames, describe: FurnitureDescriber): FurnitureSearch => {
  const listFurniture = () =>
    FURNITURE_KINDS.values().flatMap((kind) =>
      names[kind]
        .entries()
        .map(([typeId, { className }]) => ({ kind, typeId, className, described: describe({ kind, typeId }) })),
    );
  return (words) => {
    const wanted = words.trim().toLowerCase();
    return listFurniture()
      .filter(({ className, described }) => `${described.searched}\n${className.toLowerCase()}`.includes(wanted))
      .take(MOST_RESULTS)
      .map(({ described, ...furniture }) => ({ ...furniture, ...described }))
      .toArray();
  };
};
