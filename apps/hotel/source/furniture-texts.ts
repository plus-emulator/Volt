import type { FurnitureNames } from './furniture-names.ts';
import { loadText } from './load-text.ts';

const SECTION_SEPARATOR = '\f';

export interface FurnitureTexts {
  readonly floor: ReadonlyMap<number, string>;
  readonly wall: ReadonlyMap<number, string>;
}

const pairTexts = (typeIds: Iterable<number>, section: string): ReadonlyMap<number, string> => {
  const texts = section.split('\n');
  return new Map([...typeIds].map((typeId, position) => [typeId, texts[position] ?? '']));
};

export const loadFurnitureTexts = async (
  url: string,
  names: FurnitureNames,
  onFailure?: () => void,
): Promise<FurnitureTexts> => {
  const [floorSection = '', wallSection = ''] = (await loadText(url, onFailure)).split(SECTION_SEPARATOR);
  return { floor: pairTexts(names.floor.keys(), floorSection), wall: pairTexts(names.wall.keys(), wallSection) };
};
