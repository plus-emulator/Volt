import { type JsonObject, listFurnitureTypes } from './read-json.ts';

const SECTION_SEPARATOR = '\f';

export const packFurnitureColumn = (
  { roomitemtypes, wallitemtypes }: JsonObject,
  writeCell: (furnitureType: JsonObject) => string,
): string =>
  [roomitemtypes, wallitemtypes]
    .map((section) => listFurnitureTypes(section).map(writeCell).join('\n'))
    .join(SECTION_SEPARATOR);
