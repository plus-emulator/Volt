import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const COAT_TYPE = 13;
const HAIR_DYE_TYPE = 15;
const PART_TREATMENTS: ReadonlyMap<unknown, string> = new Map([
  [14, 'hairstyle'],
  [HAIR_DYE_TYPE, 'hairDye'],
  [16, 'saddle'],
]);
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
  const treatment = PART_TREATMENTS.get(specialtype);
  if (!treatment) return '';
  const parts = specialtype === HAIR_DYE_TYPE ? packParts(first, '', second) : packParts(first, second, third);
  return parts && `${treatment} ${parts}`;
};

export const packTreatments = ({ roomitemtypes }: JsonObject): string =>
  packFurnitureColumn({ roomitemtypes }, packTreatment);
