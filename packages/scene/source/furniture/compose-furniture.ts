import { type FloorFurniture, type FurnitureReference, hasNoWired, readBillboard, readChosenColor } from '@volt/world';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from '../projection.ts';
import type { Sprite, SpriteImage, SpriteOwner } from '../sprite.ts';
import { composeChestContents } from './chest-contents.ts';
import { findDigit, isDigit } from './digits.ts';
import { type Animation, type AnimationFrame, findAnimationFrame } from './furniture-animation.ts';
import { chooseDirection, type FurnitureArt, GROUP_BADGE_TAG, LAYER_LETTERS, type Layer } from './furniture-art.ts';
import { findGroupTint } from './group-tint.ts';
import {
  BACKGROUND_VISUALIZATION,
  BOARD_VISUALIZATION,
  isPictureLayer,
  type LayerPicture,
  moveBoard,
  placePicture,
} from './layer-picture.ts';
import { swingBeam } from './party-beam.ts';

const DEPTH_UNITS_PER_TILE = 1000;
const OPAQUE = 255;
const SHADOW_ALPHA = 48 / OPAQUE;
const WHITE = 0xffffff;
const RIBBON_LAYER = 2;
const RIBBONS_PER_BOX = 1000;
const WRAPPING_VISUALIZATION = 'furniture_gift_wrapped';
const BILLBOARD_LAYER = 'branded_image';
const RECOLORABLE_LAYER = 'recolorable';
const WIRED_EMBLEM_LAYER = 'wired_emblem';

export type PositionedFurniture = FloorFurniture;

export interface FurniturePose {
  readonly kind: FurnitureReference['kind'];
  readonly furniture: PositionedFurniture;
  readonly art: FurnitureArt;
  readonly picture: LayerPicture | undefined;
  readonly colorNumber: number;
  readonly groupBadge: SpriteImage | undefined;
  readonly animation: Animation | undefined;
  readonly elapsedFrames: number;
  readonly opacity: number;
}

type LayerImage = Omit<SpriteImage, 'tint' | 'alpha' | 'blend'>;

interface PosedLayer {
  readonly layer: Layer;
  readonly layerIndex: number;
  readonly direction: number;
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

const animateLayer = (
  { animation, art, elapsedFrames, furniture }: FurniturePose,
  { direction, layer, layerIndex }: PosedLayer,
): AnimationFrame => {
  const frame = findAnimationFrame(animation?.get(layerIndex), elapsedFrames, direction);
  if (isDigit(layer.tag)) return { ...frame, frameNumber: findDigit(layer.tag, furniture) };
  if (art.visualization.startsWith(WRAPPING_VISUALIZATION)) {
    return { ...frame, frameNumber: wrapLayer(furniture.wrapping, layerIndex, frame.frameNumber) };
  }
  return { ...frame, ...swingBeam(art.visualization, layerIndex, elapsedFrames) };
};

const findLayerImages = (pose: FurniturePose, posedLayer: PosedLayer): readonly LayerImage[] => {
  const { art, furniture, groupBadge, picture } = pose;
  const { direction, layer, layerIndex } = posedLayer;
  const { frameNumber, x, y } = animateLayer(pose, posedLayer);
  const asset = art.assets.get(`${art.name}_64_${LAYER_LETTERS[layerIndex]}_${direction}_${frameNumber}`);
  if (picture && isPictureLayer(layer)) return placePicture({ art, furniture, picture, layer, asset });
  const image = art.hasGroupBadge && layer.tag === GROUP_BADGE_TAG ? groupBadge : asset;
  if (!image) return [];
  const shift = moveBoard(art, furniture);
  return [
    {
      ...image,
      offsetX: image.offsetX + layer.x + x + shift.x,
      offsetY: image.offsetY + layer.y + y + shift.y,
    },
  ];
};

const findBillboardDepth = ({ art, furniture }: FurniturePose, { tag }: Layer): number => {
  if (art.visualization === BACKGROUND_VISUALIZATION) return -readBillboard(furniture).offsetZ;
  if (art.visualization !== BOARD_VISUALIZATION) return 0;
  const { offsetZ } = readBillboard(furniture);
  return tag === BILLBOARD_LAYER ? 2 * offsetZ : offsetZ;
};

const findTint = ({ art, colorNumber, furniture }: FurniturePose, { layer, layerIndex }: PosedLayer): number =>
  layer.tag === RECOLORABLE_LAYER
    ? readChosenColor(furniture)
    : (findGroupTint(layer.tag, furniture.groupLook) ?? art.colors.get(colorNumber)?.get(layerIndex) ?? WHITE);

const findOwner = ({ art, furniture, kind }: FurniturePose, layer: Layer): SpriteOwner | undefined =>
  layer.isClickThrough || art.visualization === BACKGROUND_VISUALIZATION
    ? undefined
    : { kind, id: furniture.id, layerTag: layer.tag };

const isSameImage = (shown: SpriteImage | undefined, image: LayerImage): boolean =>
  shown?.frame === image.frame &&
  shown.isFlipped === image.isFlipped &&
  shown.offsetX === image.offsetX &&
  shown.offsetY === image.offsetY;

const isShowing = (sprite: Sprite, images: readonly LayerImage[]): boolean =>
  sprite.images.length === images.length && images.every((image, place) => isSameImage(sprite.images[place], image));

const composeLayer = (pose: FurniturePose, posedLayer: PosedLayer, shownSprite: Sprite | undefined): Sprite => {
  const { furniture, opacity } = pose;
  const { layer, layerIndex } = posedLayer;
  const isEmblemHidden = layer.tag === WIRED_EMBLEM_LAYER && hasNoWired(furniture);
  const images = isEmblemHidden ? [] : findLayerImages(pose, posedLayer);
  if (shownSprite && isShowing(shownSprite, images)) return shownSprite;
  const layerDepth = findBillboardDepth(pose, layer) - (layer.z + layerIndex) / DEPTH_UNITS_PER_TILE;
  const tint = findTint(pose, posedLayer);
  const layerOpacity = layer.tag === BILLBOARD_LAYER ? readBillboard(furniture).opacity : layer.alpha / OPAQUE;
  return {
    ...projectPosition(furniture.position),
    depth: measureDepth(furniture.position) + layerDepth * DEPTH_PER_TILE,
    images: images.map((image) => ({ ...image, tint, alpha: layerOpacity * opacity, blend: layer.blend })),
    owner: findOwner(pose, layer),
  };
};

export const composeFurniture = (pose: FurniturePose, shownSprites: readonly Sprite[] = []): readonly Sprite[] => {
  const direction = chooseDirection(pose.art, pose.furniture.rotation);
  const layers = pose.art.directions.get(direction) ?? [];
  const contents = composeChestContents(pose, layers.length);
  const reusable = contents.length > 0 ? [] : shownSprites;
  const shadow = reusable.length > layers.length ? reusable[0] : composeShadow(pose);
  const sprites = layers.map((layer, layerIndex) =>
    composeLayer(pose, { layer, layerIndex, direction }, reusable.at(layerIndex - layers.length)),
  );
  return shadow ? [shadow, ...sprites, ...contents] : [...sprites, ...contents];
};
