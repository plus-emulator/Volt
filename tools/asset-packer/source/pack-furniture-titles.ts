import { type JsonObject, listFurnitureTypes } from './read-json.ts';

const SECTION_SEPARATOR = '\f';

const packTexts = ({ roomitemtypes, wallitemtypes }: JsonObject, field: string): string =>
  [roomitemtypes, wallitemtypes]
    .map((section) =>
      listFurnitureTypes(section)
        .map(({ classname, [field]: text }) =>
          typeof text === 'string' && text !== `${String(classname)} desc` ? text.replaceAll(/\s+/g, ' ').trim() : '',
        )
        .join('\n'),
    )
    .join(SECTION_SEPARATOR);

export const packFurnitureTitles = (furnitureCatalogue: JsonObject): string => packTexts(furnitureCatalogue, 'name');

export const packFurnitureDescriptions = (furnitureCatalogue: JsonObject): string =>
  packTexts(furnitureCatalogue, 'description');
