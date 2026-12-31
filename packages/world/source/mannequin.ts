import type { FloorFurniture } from './furniture.ts';

export interface Mannequin {
  readonly name: string;
  readonly gender: string;
  readonly clothes: string;
}

export const BARE_BODY = 'hd-99999-99998';
const CLOTHES_TYPES = new Set(['ca', 'cc', 'ch', 'lg', 'sh', 'wa']);

const isClothing = (garment: string): boolean => CLOTHES_TYPES.has(garment.split('-')[0] ?? '');

export const readMannequin = ({ properties }: Pick<FloorFurniture, 'properties'>): Mannequin => ({
  name: properties.get('OUTFIT_NAME') ?? '',
  gender: properties.get('GENDER') ?? '',
  clothes: properties.get('FIGURE') ?? '',
});

export const listClothes = (figure: string): string => figure.split('.').filter(isClothing).join('.');

export const dressMannequin = (figure: string): string => [listClothes(figure), BARE_BODY].join('.');

export const wearClothes = (figure: string, clothes: string): string => {
  const body = figure.split('.').filter((garment) => !isClothing(garment));
  return [...body, listClothes(clothes)].join('.');
};
