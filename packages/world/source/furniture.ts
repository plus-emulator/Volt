import type { GroupLook } from './group.ts';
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
  readonly ownerId: number;
  readonly wrapping: number;
  readonly properties: ReadonlyMap<string, string>;
  readonly groupLook: GroupLook | undefined;
}

export const PLAIN_FURNITURE: Omit<FloorFurniture, 'id' | 'typeId' | 'position' | 'rotation' | 'state'> = {
  step: undefined,
  rolledAt: undefined,
  ownerId: 0,
  wrapping: 0,
  properties: new Map(),
  groupLook: undefined,
};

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
