import type { MarketFurniture } from '@volt/world';

const WALL_NUMBER = 2;

export const numberMarketKind = (kind: MarketFurniture['kind']): number => (kind === 'wall' ? WALL_NUMBER : 1);

export const readMarketKind = (furnitureKind: number): MarketFurniture['kind'] =>
  furnitureKind === WALL_NUMBER ? 'wall' : 'floor';
