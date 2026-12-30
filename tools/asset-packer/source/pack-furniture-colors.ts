import { packFurnitureColumn } from './pack-furniture-column.ts';
import { type JsonObject, readObject } from './read-json.ts';

const WHITE = 'ffffff';
const HEX_COLOR = /^#?([\da-f]{6})$/i;

const findShownColor = ({ classname, partcolors }: JsonObject): string =>
  typeof classname === 'string' && classname.includes('*')
    ? Object.values(readObject(readObject(partcolors)['color'])).reduce<string>((shown, color) => {
        const hex = HEX_COLOR.exec(String(color))?.[1]?.toLowerCase();
        return hex && hex !== WHITE ? hex : shown;
      }, WHITE)
    : '';

export const packFurnitureColors = (furnitureCatalogue: JsonObject): string =>
  packFurnitureColumn(furnitureCatalogue, findShownColor);
