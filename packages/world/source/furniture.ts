import type { Position } from './avatar.ts';

export interface FloorFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly position: Position;
  readonly rotation: number;
  readonly state: string;
}

export interface WallFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly wallPosition: string;
  readonly state: string;
}
