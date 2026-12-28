import { type JsonObject, readObject, readObjects } from './read-json.ts';

const packNames = (section: unknown): string => {
  const entries = readObjects(readObject(section)['furnitype']).toSorted(
    (first, second) => Number(first['id']) - Number(second['id']),
  );
  return entries
    .map(({ classname, id }, position) => {
      const step = Number(id) - Number(entries[position - 1]?.['id'] ?? 0);
      return `${step === 1 ? '' : step}|${String(classname)}`;
    })
    .join('\n');
};

export const packFurnitureNames = ({ roomitemtypes, wallitemtypes }: JsonObject): string =>
  `${packNames(roomitemtypes)}\n\n${packNames(wallitemtypes)}`;
