import type { PetGroomer } from '@volt/interface';
import { readPetFigure } from '@volt/scene';
import type { HorseTreatment } from '@volt/world';
import { loadFurnitureCells } from './load-furniture-cells.ts';
import type { ArtSources, RoomArt } from './room-art.ts';

type CustomPart = readonly [layerIndex: number, partNumber: number, paletteNumber: number];
type PetFigure = ReturnType<typeof readPetFigure>;
type Breeds = NonNullable<Awaited<ReturnType<RoomArt['loadPetArt']>>>['breedColors'];

const BODY_LENGTH = 3;
const NO_PART = -1;
const HORSE_TYPE = 15;
const COAT_NAMES = [
  'Null',
  'Black',
  'White',
  'Grey',
  'Red',
  'Orange',
  'Pink',
  'Green',
  'Lime',
  'Blue',
  'Light-Blue',
  'Dark-Blue',
  'Yellow',
  'Brown',
  'Dark-Brown',
  'Beige',
  'Cyan',
  'Purple',
  'Gold',
];

const readNumbers = (list = ''): readonly number[] => list.split(',').map((text) => Number.parseInt(text, 10));

const listParts = ({ customParts }: PetFigure): readonly CustomPart[] =>
  [...customParts].map(([layerIndex, { paletteNumber, partNumber }]) => [layerIndex, partNumber, paletteNumber]);

const applyProduct = (
  figure: PetFigure,
  treatment: Exclude<HorseTreatment, 'coat'>,
  [layers, second, third]: readonly (readonly number[])[],
): readonly CustomPart[] => {
  const layerIndexes = layers ?? [];
  const { customParts } = figure;
  if (treatment === 'hairDye') {
    return layerIndexes.map((layer, place) => [
      layer,
      customParts.get(layer)?.partNumber ?? NO_PART,
      second?.[place] ?? NO_PART,
    ]);
  }
  const newParts = layerIndexes.map(
    (layer, place): CustomPart => [layer, second?.[place] ?? NO_PART, third?.[place] ?? NO_PART],
  );
  if (treatment === 'saddle') {
    return [...newParts, ...listParts(figure).filter(([layer]) => !layerIndexes.includes(layer))];
  }
  return newParts.map(([layer, part, palette]) => [layer, part, customParts.get(layer)?.paletteNumber ?? palette]);
};

const changeParts = (figure: string, treatment: Exclude<HorseTreatment, 'coat'>, lists: readonly string[]): string => {
  const parts = applyProduct(
    readPetFigure(figure),
    treatment,
    lists.map((list) => readNumbers(list)),
  );
  if (parts.length === 0 || parts.flat().some(Number.isNaN)) return figure;
  return [...figure.split(' ').slice(0, BODY_LENGTH), parts.length, ...parts.flat()].join(' ');
};

const dyeCoat = (figure: string, coatName: string, breeds: Breeds): string => {
  const [type, presentPalette, ...rest] = figure.split(' ');
  const breedNumber = breeds.get(Number(presentPalette))?.breedNumber;
  const colorTag = COAT_NAMES.indexOf(coatName);
  if (colorTag < 0) return figure;
  const [palette = presentPalette] =
    [...breeds].find(([, breed]) => breed.colorTag === colorTag && breed.breedNumber === breedNumber) ?? [];
  return [type, palette, ...rest].join(' ');
};

export const loadPetGroomer = async (
  art: Pick<RoomArt, 'loadPetArt'>,
  sources: Pick<ArtSources, 'assetUrl' | 'names'>,
): Promise<PetGroomer> => {
  const [cells, horse] = await Promise.all([
    loadFurnitureCells(sources, 'pet-products.txt'),
    art.loadPetArt(HORSE_TYPE),
  ]);
  const breeds: Breeds = horse?.breedColors ?? new Map();
  return ({ figure, treatment, typeId }) => {
    const [, ...lists] = cells.get(typeId)?.split(' ') ?? [];
    return treatment === 'coat' ? dyeCoat(figure, lists.join(' '), breeds) : changeParts(figure, treatment, lists);
  };
};
