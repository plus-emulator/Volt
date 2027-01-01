import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import { loadText } from '../hotel-files/load-text.ts';

const SECTION_SEPARATOR = '\f';

export interface FurnitureTexts {
  readonly floor: ReadonlyMap<number, string>;
  readonly wall: ReadonlyMap<number, string>;
}

type SplitTexts = Readonly<Record<keyof FurnitureTexts, ReadonlyMap<number, readonly string[]>>>;

const pairTexts = (typeIds: Iterable<number>, section: string): ReadonlyMap<number, string> => {
  const texts = section.split('\n');
  return new Map([...typeIds].map((typeId, position) => [typeId, texts[position] ?? '']));
};

export const loadFurnitureTexts = async (url: string, names: FurnitureNames): Promise<FurnitureTexts> => {
  const [floorSection = '', wallSection = ''] = (await loadText(url)).split(SECTION_SEPARATOR);
  return { floor: pairTexts(names.floor.keys(), floorSection), wall: pairTexts(names.wall.keys(), wallSection) };
};

const splitLines = (lines: ReadonlyMap<number, string>, separator: string): ReadonlyMap<number, readonly string[]> =>
  new Map(Array.from(lines, ([typeId, line]) => [typeId, line.split(separator)]));

export const splitFurnitureTexts = ({ floor, wall }: FurnitureTexts, separator: string): SplitTexts => ({
  floor: splitLines(floor, separator),
  wall: splitLines(wall, separator),
});
