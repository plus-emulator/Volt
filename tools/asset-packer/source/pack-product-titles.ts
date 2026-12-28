import { type JsonObject, listFurnitureTypes, readObject, readObjects } from './read-json.ts';

export const packProductTitles = (
  { productdata }: JsonObject,
  { roomitemtypes, wallitemtypes }: JsonObject,
): string => {
  const classNames = new Set(
    [roomitemtypes, wallitemtypes].flatMap(listFurnitureTypes).map(({ classname }) => classname),
  );
  return readObjects(readObject(productdata)['product'])
    .filter(({ code, name }) => typeof name === 'string' && !classNames.has(code))
    .map(({ code, name }) => `${String(code)}|${String(name)}`)
    .join('\n');
};
