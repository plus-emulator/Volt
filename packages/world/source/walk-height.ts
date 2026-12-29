import type { FloorFurniture } from './furniture.ts';

const TWO_FLOORS = 1;

export const canWalkUnder = ({ wrapping }: Pick<FloorFurniture, 'wrapping'>): boolean => wrapping === TWO_FLOORS;
