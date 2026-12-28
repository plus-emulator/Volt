import type { Movement } from './movement.ts';

export interface FurnitureReference {
  readonly kind: 'floor' | 'wall';
  readonly id: number;
}

export interface FloorFurniture extends Movement {
  readonly id: number;
  readonly typeId: number;
  readonly rotation: number;
  readonly state: string;
  readonly rolledAt: number | undefined;
}

export interface WallSpot {
  readonly side: 'left' | 'right';
  readonly x: number;
  readonly y: number;
  readonly stepsAcross: number;
  readonly stepsDown: number;
}

export interface WallFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly spot: WallSpot;
  readonly state: string;
}
