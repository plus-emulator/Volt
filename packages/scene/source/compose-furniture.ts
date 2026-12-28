import type { FloorFurniture } from '@volt/world';
import { findAnimationFrame } from './furniture-animation.ts';
import { chooseDirection, type FurnitureArt, type Layer } from './furniture-art.ts';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from './projection.ts';
import type { Sprite } from './sprite.ts';

const LAYER_LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const DEPTH_UNITS_PER_TILE = 1000;
const OPAQUE = 255;
const SHADOW_ALPHA = 48 / OPAQUE;
const WHITE = 0xffffff;

export interface FurniturePose {
  readonly furniture: FloorFurniture;
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly elapsedFrames: number;
}

export const readAnimationNumber = (state: string): number => Number.parseInt(state, 10) || 0;

const composeShadow = ({ art, furniture }: FurniturePose): Sprite | undefined => {
  const direction = chooseDirection(art, furniture.rotation);
  const asset = art.assets.get(`${art.name}_64_sd_${direction}_0`);
  if (!asset) return undefined;
  const origin = projectPosition(furniture.position);
  return {
    frame: asset.frame,
    x: origin.x + asset.offsetX,
    y: origin.y + asset.offsetY,
    depth: measureDepth(furniture.position) + DEPTH_PER_TILE,
    isFlipped: asset.isFlipped,
    tint: WHITE,
    alpha: SHADOW_ALPHA,
    blend: 'normal',
    owner: undefined,
  };
};

const composeLayer = (pose: FurniturePose, layer: Layer, layerIndex: number): Sprite | undefined => {
  const { art, colorNumber, elapsedFrames, furniture } = pose;
  const direction = chooseDirection(art, furniture.rotation);
  const animation = art.animations.get(readAnimationNumber(furniture.state));
  const { frameNumber, x, y } = findAnimationFrame(animation?.get(layerIndex), elapsedFrames);
  const asset = art.assets.get(`${art.name}_64_${LAYER_LETTERS[layerIndex]}_${direction}_${frameNumber}`);
  if (!asset) return undefined;
  const origin = projectPosition(furniture.position);
  const layerDepth = -(layer.z + layerIndex) / DEPTH_UNITS_PER_TILE;
  return {
    frame: asset.frame,
    x: origin.x + asset.offsetX + layer.x + x,
    y: origin.y + asset.offsetY + layer.y + y,
    depth: measureDepth(furniture.position) + layerDepth * DEPTH_PER_TILE,
    isFlipped: asset.isFlipped,
    tint: art.colors.get(colorNumber)?.get(layerIndex) ?? WHITE,
    alpha: layer.alpha / OPAQUE,
    blend: layer.blend,
    owner: layer.isClickThrough ? undefined : { kind: 'floorFurniture', id: furniture.id },
  };
};

export const composeFurniture = (pose: FurniturePose): readonly Sprite[] => {
  const layers = pose.art.directions.get(chooseDirection(pose.art, pose.furniture.rotation)) ?? [];
  return [composeShadow(pose), ...layers.map((layer, layerIndex) => composeLayer(pose, layer, layerIndex))].filter(
    (sprite) => sprite !== undefined,
  );
};
