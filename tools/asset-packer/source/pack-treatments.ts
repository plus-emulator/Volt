import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const COAT_TYPE = 13;
const HAIRSTYLE_TYPE = 14;
const HAIR_DYE_TYPE = 15;
const SADDLE_TYPE = 16;
const COATS =
  'Null Black White Grey Red Orange Pink Green Lime Blue Light-Blue Dark-Blue Yellow Brown Dark-Brown Beige Cyan Purple Gold'.split(
    ' ',
  );
const NUMBER = /^-?\d+$/;
const UNCHANGED = '-1';

const readNumbers = (list: string): readonly string[] => list.split(',').filter((number) => NUMBER.test(number));

const packParts = (layers = '', shapes = '', palettes = ''): string => {
  const [layerNumbers = [], shapeNumbers = [], paletteNumbers = []] = [layers, shapes, palettes].map(readNumbers);
  return layerNumbers
    .map((layer, position) =>
      [layer, shapeNumbers[position] ?? UNCHANGED, paletteNumbers[position] ?? UNCHANGED].join(' '),
    )
    .join(' ');
};

const packTreatment = ({ customparams, specialtype }: JsonObject): string => {
  const [, first = '', second, third] = String(customparams).split(' ');
  if (specialtype === COAT_TYPE) return COATS.includes(first) ? `coat ${COATS.indexOf(first)}` : '';
  if (specialtype === HAIR_DYE_TYPE) return packParts(first, '', second);
  return specialtype === HAIRSTYLE_TYPE || specialtype === SADDLE_TYPE ? packParts(first, second, third) : '';
};

export const packTreatments = ({ roomitemtypes }: JsonObject): string =>
  packFurnitureColumn({ roomitemtypes }, packTreatment);
