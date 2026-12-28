import type { Position } from './avatar.ts';

export interface FurnitureReference {
  readonly kind: 'floor' | 'wall';
  readonly id: number;
}

export interface FloorFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly position: Position;
  readonly rotation: number;
  readonly state: string;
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
