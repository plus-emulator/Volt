import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const packTexts = (furnitureCatalogue: JsonObject, field: string): string =>
  packFurnitureColumn(furnitureCatalogue, ({ classname, [field]: text }) =>
    typeof text === 'string' && text !== `${String(classname)} desc` ? text.replaceAll(/\s+/g, ' ').trim() : '',
  );

export const packFurnitureTitles = (furnitureCatalogue: JsonObject): string => packTexts(furnitureCatalogue, 'name');

export const packFurnitureDescriptions = (furnitureCatalogue: JsonObject): string =>
  packTexts(furnitureCatalogue, 'description');
