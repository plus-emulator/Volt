import type { Tile } from '@volt/world';

export const ACTIVITIES = ['ready', 'making', 'stunned', 'shielded'] as const;
export const THROW_STYLES = ['quick', 'shortLob', 'longLob', 'automatic'] as const;
export const UNKNOWN_TEAM = 0;

type Activity = (typeof ACTIVITIES)[number];
export type ThrowStyle = (typeof THROW_STYLES)[number];

export interface Snowball {
  readonly kind: 'snowball';
  readonly id: number;
  x: number;
  y: number;
  z: number;
  readonly angle: number;
  readonly style: ThrowStyle;
  subturnsLeft: number;
  readonly throwerId: number;
  readonly halfFlight: number;
  readonly speed: number;
  readonly team: number;
}

export interface Tree {
  readonly kind: 'tree';
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly height: number;
  readonly furnitureId: number;
  readonly mostHits: number;
  hits: number;
}

export interface SnowballPile {
  readonly kind: 'pile';
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly mostSnowballs: number;
  snowballCount: number;
  readonly furnitureId: number;
}

export interface SnowballMachine {
  readonly kind: 'machine';
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly mostSnowballs: number;
  snowballCount: number;
  readonly furnitureId: number;
}

export interface Contestant {
  readonly kind: 'contestant';
  readonly id: number;
  x: number;
  y: number;
  tile: Tile;
  nextTile: Tile;
  rotation: number;
  hitPoints: number;
  snowballCount: number;
  activity: Activity;
  activitySubturns: number;
  goalX: number;
  goalY: number;
  score: number;
  readonly team: number;
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  subturnsToNextThrow: number;
  isRunning: boolean;
}

export type SnowballSource = SnowballPile | SnowballMachine;
export type ArenaBody = Tree | SnowballSource | Contestant;
export type ArenaObject = Snowball | ArenaBody;
