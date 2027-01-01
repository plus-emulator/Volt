import type { FurnitureReference } from '@volt/world';

const WALL_PRODUCT = /^[iw]/i;

export const readProductKind = (productKind: string): FurnitureReference['kind'] =>
  WALL_PRODUCT.test(productKind) ? 'wall' : 'floor';
