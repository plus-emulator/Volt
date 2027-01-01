import { DEPTH_PER_TILE, measureDepth, type Point, projectPosition } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { FurniturePose } from './compose-furniture.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { LayerPicture } from './layer-picture.ts';

const CHEST_VISUALIZATION = 'furniture_furnichest';
const PLACES_BY_COUNT: readonly (readonly Point[])[] = [
  [],
  [{ x: 0, y: -68 }],
  [
    { x: 16, y: -70 },
    { x: -14, y: -59 },
  ],
  [
    { x: 12, y: -52 },
    { x: -17, y: -70 },
    { x: 17, y: -87 },
  ],
  [
    { x: 14, y: -50 },
    { x: -14, y: -59 },
    { x: 19, y: -78 },
    { x: -20, y: -90 },
  ],
];
const FRAMES_PER_STEP = 7;
const HIGHEST_STEP = 2;
const CLEAREST = { y: -40, alpha: 0.9 };
const FAINTEST = { y: -100, alpha: 0.4 };
const DEPTH_UNITS_PER_TILE = 10_000;
const LAYER_DEPTH_UNITS = 10;

const findAlpha = (y: number): number =>
  CLEAREST.alpha + ((y - CLEAREST.y) / (FAINTEST.y - CLEAREST.y)) * (FAINTEST.alpha - CLEAREST.alpha);

const findFloatHeight = (elapsedFrames: number): number => {
  const step = Math.floor(elapsedFrames / FRAMES_PER_STEP) % (2 * HIGHEST_STEP);
  return Math.min(step, 2 * HIGHEST_STEP - step);
};

export const findNextFloat = (
  { visualization }: FurnitureArt,
  picture: LayerPicture | undefined,
  elapsedFrames: number,
): number =>
  picture && visualization === CHEST_VISUALIZATION
    ? elapsedFrames + FRAMES_PER_STEP - (elapsedFrames % FRAMES_PER_STEP)
    : Number.POSITIVE_INFINITY;

export const composeChestContents = (
  { art, elapsedFrames, furniture, kind, opacity, picture }: FurniturePose,
  layerCount: number,
): readonly Sprite[] => {
  if (!picture || art.visualization !== CHEST_VISUALIZATION) return [];
  const isMirrored = (furniture.id + furniture.rotation / 2) % 2 === 1;
  const places = PLACES_BY_COUNT[picture.tiles.length] ?? [];
  const height = findFloatHeight(elapsedFrames);
  return picture.tiles.flatMap(({ frame }, position): readonly Sprite[] => {
    const place = places[position];
    if (!place) return [];
    const offsetX = Math.round((isMirrored ? -place.x : place.x) - frame.width / 2);
    const offsetY = Math.round(place.y + frame.height / 2 - height);
    const depth = (place.y - layerCount * LAYER_DEPTH_UNITS) / DEPTH_UNITS_PER_TILE;
    const look = { tint: 0xffffff, alpha: findAlpha(place.y) * opacity, blend: 'normal' } as const;
    return [
      {
        ...projectPosition(furniture.position),
        depth: measureDepth(furniture.position) + depth * DEPTH_PER_TILE,
        images: [{ frame, offsetX, offsetY, isFlipped: false, ...look }],
        owner: { kind, id: furniture.id, layerTag: '' },
        isClickThrough: true,
      },
    ];
  });
};
