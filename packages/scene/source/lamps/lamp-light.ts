import type { Position } from '@volt/world';
import type { SpriteImage } from '../sprite.ts';

export const MOST_LAMPS = 8;
export const MOST_BLOCKERS = 32;

export type LightColor = readonly [red: number, green: number, blue: number];

export interface LightShape {
  readonly kind: 'flat' | 'box' | 'body' | 'lamp';
  readonly place: Position;
  readonly size: Position;
}

export interface Lamp {
  readonly bulb: Position;
  readonly color: LightColor;
  readonly level: number;
}

export interface LampSettings {
  readonly lampTypes: ReadonlySet<number>;
  readonly reversedLampTypes: ReadonlySet<number>;
  readonly brightness: number;
  readonly reach: number;
  readonly dimming: number;
}

export interface LampLight {
  readonly settings: LampSettings;
  readonly lamps: readonly Lamp[];
  readonly blockers: readonly LightShape[];
  readonly shapes: Pick<ReadonlyMap<readonly SpriteImage[], LightShape>, 'get'>;
}
