import { type FloorFurniture, readBillboard } from '@volt/world';
import type { Point } from '../projection.ts';
import type { Frame } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import { chooseDirection, type FurnitureArt, LAYER_LETTERS, type Layer } from './furniture-art.ts';

interface PictureTile extends Point {
  readonly frame: Frame;
}

export interface LayerPicture {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly PictureTile[];
}

export interface PicturedLayer {
  readonly art: FurnitureArt;
  readonly furniture: FloorFurniture;
  readonly picture: LayerPicture;
  readonly layer: Layer;
  readonly asset: SpriteAsset | undefined;
}

export const BACKGROUND_VISUALIZATION = 'furniture_bg';
export const BOARD_VISUALIZATION = 'furniture_bb';
const PHOTO_VISUALIZATION = 'furniture_external_image';
const UNMOVED: Point = { x: 0, y: 0 };
const BADGE_SPACE = 40;
const MANNEQUIN_SHIFT = { x: 15, y: 71 };
const ON_CORNER: readonly [number, number] = [0, 0];
const BACKGROUND_ANCHORS: Readonly<Record<number, readonly [number, number]>> = {
  1: [0, 1],
  4: [0.5, 0.5],
  5: [1, 0],
  7: [1, 1],
};

const placeBackground = ({ art, furniture, picture }: PicturedLayer): Point => {
  const { offsetX, offsetY, scale } = readBillboard(furniture);
  const [across, down] = BACKGROUND_ANCHORS[chooseDirection(art, furniture.rotation)] ?? ON_CORNER;
  return {
    x: offsetX - Math.round(picture.width / scale) * across,
    y: offsetY - Math.round(picture.height / scale) * down,
  };
};

export const moveBoard = ({ visualization }: FurnitureArt, furniture: FloorFurniture): Point => {
  if (visualization !== BOARD_VISUALIZATION) return UNMOVED;
  const { offsetX, offsetY } = readBillboard(furniture);
  return { x: offsetX, y: offsetY };
};

const placeOnBoard = ({ art, furniture, layer, picture }: PicturedLayer): Point => {
  const { x, y } = moveBoard(art, furniture);
  const { isMirrored, isUpsideDown, scale } = readBillboard(furniture);
  const growth = 1 - 1 / scale;
  return {
    x: layer.x + 2 * x - (isMirrored ? picture.width * growth : 0),
    y: layer.y + 2 * y - (isUpsideDown ? picture.height * growth : 0),
  };
};

const PLACEMENTS: Readonly<Record<string, (pictured: PicturedLayer) => Point>> = {
  BADGE: ({ layer, picture }) => ({
    x: layer.x + Math.trunc((BADGE_SPACE - picture.width) / 2),
    y: layer.y + Math.trunc((BADGE_SPACE - picture.height) / 2),
  }),
  THUMBNAIL: ({ art, asset, layer }) => ({
    x: layer.x + (asset?.offsetX ?? 0),
    y: layer.y + (asset?.offsetY ?? 0) - (art.visualization === PHOTO_VISUALIZATION ? 1 : 0),
  }),
  avatar_image: ({ asset }) => ({
    x: MANNEQUIN_SHIFT.x + (asset?.offsetX ?? 0),
    y: MANNEQUIN_SHIFT.y + (asset?.offsetY ?? 0),
  }),
  branded_image: (pictured) =>
    pictured.art.visualization === BACKGROUND_VISUALIZATION ? placeBackground(pictured) : placeOnBoard(pictured),
};

export const isPictureLayer = ({ tag }: Layer): boolean => tag in PLACEMENTS;

export const placePicture = (pictured: PicturedLayer): readonly SpriteAsset[] => {
  const corner = PLACEMENTS[pictured.layer.tag]?.(pictured) ?? UNMOVED;
  return pictured.picture.tiles.map(({ frame, x, y }) => ({
    frame,
    offsetX: corner.x + x,
    offsetY: corner.y + y,
    isFlipped: false,
    hasPalette: false,
  }));
};

export const findPictureArea = (art: FurnitureArt, rotation: number): Pick<Frame, 'width' | 'height'> | undefined => {
  const direction = chooseDirection(art, rotation);
  const layerIndex = art.directions.get(direction)?.findIndex(isPictureLayer) ?? -1;
  return art.assets.get(`${art.name}_64_${LAYER_LETTERS[layerIndex]}_${direction}_0`)?.frame;
};
