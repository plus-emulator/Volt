import type { FurnitureDescriber, ListedFurniture } from '@volt/interface';
import { type FurnitureNames, POSTER_CLASS } from '../hotel-files/furniture-names.ts';

const FURNITURE_KINDS = ['floor', 'wall'] as const;
const NO_POSTER = '';
const POSTER_NUMBERS: readonly (readonly [first: number, last: number])[] = [
  [1, 59],
  [83, 83],
  [500, 518],
  [520, 523],
  [1000, 1006],
  [2000, 2008],
];

const listPosterIds = (): readonly string[] =>
  POSTER_NUMBERS.flatMap(([first, last]) =>
    Array.from({ length: last - first + 1 }, (_none, position) => String(first + position)),
  );

export const listFurniture = (names: FurnitureNames, describe: FurnitureDescriber): readonly ListedFurniture[] => {
  const listed: ListedFurniture[] = [];
  for (const kind of FURNITURE_KINDS) {
    for (const [typeId, { className }] of names[kind].entries()) {
      for (const posterId of className === POSTER_CLASS ? listPosterIds() : [NO_POSTER]) {
        const code = posterId ? `${className}*${posterId}` : className;
        const described = describe({ kind, typeId, state: posterId });
        listed.push({
          id: `${kind}:${code}`,
          kind,
          typeId,
          posterId,
          code,
          get title() {
            return described.title;
          },
          get searched() {
            return `${described.searched}\n${code.toLowerCase()}`;
          },
        });
      }
    }
  }
  const { compare } = new Intl.Collator();
  return listed
    .map((furniture) => ({ furniture, name: furniture.searched }))
    .toSorted((first, second) => compare(first.name, second.name))
    .map(({ furniture }) => furniture);
};
