import { type JsonObject, listFurnitureTypes } from './read-json.ts';

const SECTION_SEPARATOR = '\f';

const packTitles = (section: unknown): string =>
  listFurnitureTypes(section)
    .map(({ name }) => (typeof name === 'string' ? name.replaceAll(/\s+/g, ' ').trim() : ''))
    .join('\n');

export const packFurnitureTitles = ({ roomitemtypes, wallitemtypes }: JsonObject): string =>
  [roomitemtypes, wallitemtypes].map(packTitles).join(SECTION_SEPARATOR);
