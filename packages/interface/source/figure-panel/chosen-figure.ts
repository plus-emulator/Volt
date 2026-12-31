import type { SavedFigure } from '@volt/world';

export interface ChosenFigure {
  readonly gender: string;
  readonly garmentIds: ReadonlyMap<string, number>;
  readonly colorIds: ReadonlyMap<string, readonly number[]>;
}

export const isSameFigure = (first: SavedFigure, second: SavedFigure): boolean =>
  first.figure === second.figure && first.gender === second.gender;

export const readChosenFigure = ({ figure, gender }: SavedFigure): ChosenFigure => {
  const garments = figure
    .split('.')
    .map((garment) => garment.split('-'))
    .filter(([, garmentId]) => garmentId);
  return {
    gender: gender.toUpperCase(),
    garmentIds: new Map(garments.map(([type = '', garmentId]) => [type, Number(garmentId)])),
    colorIds: new Map(
      garments.map(([type = '', , ...colorIds]) => [type, colorIds.map(Number).filter((colorId) => colorId > 0)]),
    ),
  };
};
