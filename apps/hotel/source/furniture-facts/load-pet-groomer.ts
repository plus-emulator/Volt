import type { PetGroomer } from '@volt/interface';
import { readPetFigure } from '@volt/scene';
import { HORSE_TYPE } from '@volt/world';
import { loadFurnitureCells } from './load-furniture-cells.ts';
import type { ArtSources, RoomArt } from '../room-view/room-art.ts';

type CustomPart = readonly [layerIndex: number, partNumber: number, paletteNumber: number];
type PetFigure = ReturnType<typeof readPetFigure>;
type Breeds = NonNullable<Awaited<ReturnType<RoomArt['loadPetArt']>>>['breedColors'];

const BODY_LENGTH = 3;
const PART_LENGTH = 3;

const readParts = (numbers: readonly number[]): readonly CustomPart[] =>
  Array.from({ length: Math.floor(numbers.length / PART_LENGTH) }, (_part, order): CustomPart => {
    const [layerIndex = 0, partNumber = 0, paletteNumber = 0] = numbers.slice(order * PART_LENGTH);
    return [layerIndex, partNumber, paletteNumber];
  });

const listOtherParts = ({ customParts }: PetFigure, newParts: readonly CustomPart[]): readonly CustomPart[] =>
  [...customParts]
    .filter(([layerIndex]) => !newParts.some(([newLayerIndex]) => newLayerIndex === layerIndex))
    .map(([layerIndex, { paletteNumber, partNumber }]) => [layerIndex, partNumber, paletteNumber]);

const applyParts = (figure: PetFigure, treatment: string, parts: readonly CustomPart[]): readonly CustomPart[] => {
  if (treatment === 'saddle') return [...parts, ...listOtherParts(figure, parts)];
  const isDye = treatment === 'hairDye';
  return parts.map(([layerIndex, partNumber, paletteNumber]) => {
    const worn = figure.customParts.get(layerIndex);
    return isDye
      ? [layerIndex, worn?.partNumber ?? partNumber, paletteNumber]
      : [layerIndex, partNumber, worn?.paletteNumber ?? paletteNumber];
  });
};

const changeParts = (figure: string, treatment: string, numbers: readonly number[]): string => {
  const parts = applyParts(readPetFigure(figure), treatment, readParts(numbers));
  return [...figure.split(' ').slice(0, BODY_LENGTH), parts.length, ...parts.flat()].join(' ');
};

const dyeCoat = (figure: string, colorTag: number | undefined, breeds: Breeds): string => {
  const [type, presentPalette, ...rest] = figure.split(' ');
  const breedNumber = breeds.get(Number(presentPalette))?.breedNumber;
  const [palette = presentPalette] =
    [...breeds].find(([, breed]) => breed.colorTag === colorTag && breed.breedNumber === breedNumber) ?? [];
  return [type, palette, ...rest].join(' ');
};

export const loadPetGroomer = async (
  art: Pick<RoomArt, 'loadPetArt'>,
  sources: Pick<ArtSources, 'assetUrl' | 'names'>,
): Promise<PetGroomer> => {
  const [cells, horse] = await Promise.all([
    loadFurnitureCells(sources, 'furniture-treatments.txt'),
    art.loadPetArt(HORSE_TYPE),
  ]);
  const breeds: Breeds = horse?.breedColors ?? new Map();
  return (figure, typeId) => {
    const [treatment, ...words] = cells.get(typeId)?.split(' ') ?? [];
    if (!treatment) return figure;
    const numbers = words.map(Number);
    return treatment === 'coat' ? dyeCoat(figure, numbers[0], breeds) : changeParts(figure, treatment, numbers);
  };
};
