import type { FloorFurniture, FurnitureReference } from '@volt/world';
import { type Animation, findAnimationFrame } from './furniture-animation.ts';
import { chooseDirection, type FurnitureArt, GROUP_BADGE_TAG, LAYER_LETTERS, type Layer } from './furniture-art.ts';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from '../projection.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import { findGroupTint } from './group-tint.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';

const DEPTH_UNITS_PER_TILE = 1000;
const OPAQUE = 255;
const SHADOW_ALPHA = 48 / OPAQUE;
const WHITE = 0xffffff;
const RIBBON_LAYER = 2;
const RIBBONS_PER_BOX = 1000;

export type PositionedFurniture = FloorFurniture;

export interface FurniturePose {
  readonly kind: FurnitureReference['kind'];
  readonly furniture: PositionedFurniture;
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly groupBadge: SpriteImage | undefined;
  readonly animation: Animation | undefined;
  readonly elapsedFrames: number;
  readonly opacity: number;
}

const composeShadow = ({ art, furniture, opacity }: FurniturePose): Sprite | undefined => {
  const direction = chooseDirection(art, furniture.rotation);
  const asset = art.assets.get(`${art.name}_64_sd_${direction}_0`);
  if (!asset) return undefined;
  return {
    ...projectPosition(furniture.position),
    depth: measureDepth(furniture.position) + DEPTH_PER_TILE,
    images: [{ ...asset, tint: WHITE, alpha: SHADOW_ALPHA * opacity, blend: 'normal' }],
    owner: undefined,
  };
};

const wrapLayer = (wrapping: number, layerIndex: number, animatedFrame: number): number => {
  if (animatedFrame !== 0 || layerIndex > RIBBON_LAYER) return animatedFrame;
  return layerIndex === RIBBON_LAYER ? wrapping % RIBBONS_PER_BOX : Math.floor(wrapping / RIBBONS_PER_BOX);
};

const findAsset = (
  { art, groupBadge }: FurniturePose,
  { tag }: Layer,
  frameName: string,
): SpriteAsset | SpriteImage | undefined =>
  art.hasGroupBadge && tag === GROUP_BADGE_TAG ? groupBadge : art.assets.get(`${art.name}_64_${frameName}`);

const findTint = ({ art, colorNumber, furniture }: FurniturePose, layer: Layer, layerIndex: number): number =>
  findGroupTint(layer.tag, furniture.groupLook) ?? art.colors.get(colorNumber)?.get(layerIndex) ?? WHITE;

const composeLayer = (pose: FurniturePose, layer: Layer, layerIndex: number): Sprite | undefined => {
  const { animation, art, elapsedFrames, furniture, kind, opacity } = pose;
  const direction = chooseDirection(art, furniture.rotation);
  const { frameNumber: animatedFrame, x, y } = findAnimationFrame(animation?.get(layerIndex), elapsedFrames, direction);
  const frameNumber = art.isWrapping ? wrapLayer(furniture.wrapping, layerIndex, animatedFrame) : animatedFrame;
  const asset = findAsset(pose, layer, `${LAYER_LETTERS[layerIndex]}_${direction}_${frameNumber}`);
  if (!asset) return undefined;
  const layerDepth = -(layer.z + layerIndex) / DEPTH_UNITS_PER_TILE;
  return {
    ...projectPosition(furniture.position),
    depth: measureDepth(furniture.position) + layerDepth * DEPTH_PER_TILE,
    images: [
      {
        ...asset,
        offsetX: asset.offsetX + layer.x + x,
        offsetY: asset.offsetY + layer.y + y,
        tint: findTint(pose, layer, layerIndex),
        alpha: (layer.alpha / OPAQUE) * opacity,
        blend: layer.blend,
      },
    ],
    owner: layer.isClickThrough ? undefined : { kind, id: furniture.id, layerTag: layer.tag },
  };
};

export const composeFurniture = (pose: FurniturePose): readonly Sprite[] => {
  const layers = pose.art.directions.get(chooseDirection(pose.art, pose.furniture.rotation)) ?? [];
  return [composeShadow(pose), ...layers.map((layer, layerIndex) => composeLayer(pose, layer, layerIndex))].filter(
    (sprite) => sprite !== undefined,
  );
};
