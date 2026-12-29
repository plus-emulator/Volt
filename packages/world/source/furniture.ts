import type { GroupLook } from './group.ts';
import type { HighScores } from './high-scores.ts';
import type { Movement } from './movement.ts';

export interface FurnitureReference {
  readonly kind: 'floor' | 'wall';
  readonly id: number;
}

export const readPick = (pick: number): FurnitureReference => ({
  id: Math.abs(pick),
  kind: pick < 0 ? 'wall' : 'floor',
});

export const writePick = ({ id, kind }: FurnitureReference): number => (kind === 'wall' ? -id : id);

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
  readonly texts: readonly string[];
  readonly numbers: readonly number[];
  readonly highScores: HighScores | undefined;
}

export const PLAIN_FURNITURE: Omit<FloorFurniture, 'id' | 'typeId' | 'position' | 'rotation' | 'state'> = {
  step: undefined,
  rolledAt: undefined,
  ownerId: 0,
  wrapping: 0,
  properties: new Map(),
  groupLook: undefined,
  texts: [],
  numbers: [],
  highScores: undefined,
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
  readonly ownerId: number;
  readonly spot: WallSpot;
  readonly state: string;
}
