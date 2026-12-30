import type { Point } from '../projection.ts';
import type { Frame, Sprite } from '../sprite.ts';

export const PIXELS_PER_TILE = 32;
export const TILE_RADIUS = 0.5;

const STANDARD_THICKNESS = 0.25;

export interface SurfacePlane {
  readonly facing: 'east' | 'south' | 'up';
  readonly offset: number;
}

export interface Surface {
  readonly origin: Point;
  readonly across: Point;
  readonly down: Point;
  readonly frame: Frame | undefined;
  readonly textureX: number;
  readonly textureY: number;
  readonly textureWidth: number;
  readonly textureHeight: number;
  readonly tint: number;
  readonly plane?: SurfacePlane;
}

export interface WindowViews {
  readonly openings: readonly Surface[];
  readonly views: readonly Surface[];
}

export interface SpriteRun {
  readonly sprites: readonly Sprite[];
  readonly start: number;
  readonly end: number;
}

export interface SceneLayer {
  readonly surfaces: readonly Surface[];
  readonly windowViews: WindowViews | undefined;
  readonly spriteRuns: readonly SpriteRun[];
}

export const shade = (tint: number, light: number): number => {
  const shadeChannel = (shift: number): number =>
    Math.round((((tint >> shift) & 0xff) * ((light >> shift) & 0xff)) / 0xff) << shift;
  return shadeChannel(16) | shadeChannel(8) | shadeChannel(0);
};

export const measureThickness = (setting: number): number => STANDARD_THICKNESS * 2 ** setting;
