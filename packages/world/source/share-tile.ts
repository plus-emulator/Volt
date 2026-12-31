import type { FloorFurniture } from './furniture.ts';

const SHARED = 1;

export const canShareTile = ({ wrapping }: Pick<FloorFurniture, 'wrapping'>): boolean => wrapping === SHARED;
