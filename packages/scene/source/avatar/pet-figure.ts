import { WHITE } from '../sprite.ts';

const HEX_RADIX = 16;
const CUSTOM_PARTS_START = 4;
const CUSTOM_PART_LENGTH = 3;

interface CustomPart {
  readonly partNumber: number;
  readonly paletteNumber: number;
}

export interface PetFigure {
  readonly typeId: number;
  readonly paletteNumber: number;
  readonly tint: number;
  readonly customParts: ReadonlyMap<number, CustomPart>;
}

const readCustomParts = (values: readonly number[]): ReadonlyMap<number, CustomPart> => {
  const customParts = new Map<number, CustomPart>();
  for (let start = 0; start + CUSTOM_PART_LENGTH <= values.length; start += CUSTOM_PART_LENGTH) {
    const [layerIndex = 0, partNumber = 0, paletteNumber = 0] = values.slice(start);
    customParts.set(layerIndex, { partNumber, paletteNumber });
  }
  return customParts;
};

export const readPetFigure = (figure: string): PetFigure => {
  const values = figure.split(' ');
  const [typeId = '0', paletteNumber = '0', color = ''] = values;
  const tint = Number.parseInt(color, HEX_RADIX);
  return {
    typeId: Number(typeId),
    paletteNumber: Number(paletteNumber),
    tint: Number.isNaN(tint) ? WHITE : tint,
    customParts: readCustomParts(values.slice(CUSTOM_PARTS_START).map(Number)),
  };
};

export const chooseCustomPart = (
  { customParts, paletteNumber }: PetFigure,
  layerIndex: number,
): { readonly paletteNumber: number; readonly suffix: string } => {
  const customPart = customParts.get(layerIndex);
  return {
    paletteNumber: customPart && customPart.paletteNumber >= 0 ? customPart.paletteNumber : paletteNumber,
    suffix: customPart && customPart.partNumber >= 0 ? `_${customPart.partNumber}` : '',
  };
};
