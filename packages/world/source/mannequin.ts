import type { FloorFurniture } from './furniture.ts';

export interface Mannequin {
  readonly name: string;
  readonly gender: string;
  readonly clothes: string;
}

const CLOTHES_TYPES = new Set(['ca', 'cc', 'ch', 'lg', 'sh', 'wa']);

const isClothing = (garment: string): boolean => CLOTHES_TYPES.has(garment.split('-')[0] ?? '');

export const readMannequin = ({ properties }: Pick<FloorFurniture, 'properties'>): Mannequin => ({
  name: properties.get('OUTFIT_NAME') ?? '',
  gender: properties.get('GENDER') ?? '',
  clothes: properties.get('FIGURE') ?? '',
});

export const findClothes = (figure: string): string => figure.split('.').filter(isClothing).join('.');

export const wearClothes = (figure: string, clothes: string): string => {
  const body = figure.split('.').filter((garment) => !isClothing(garment));
  return [...body, findClothes(clothes)].join('.');
};
