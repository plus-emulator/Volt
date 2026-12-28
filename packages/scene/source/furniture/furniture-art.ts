import { type Animation, readAnimations } from './furniture-animation.ts';
import { type JsonObject, mapNumberedEntries, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { Blend } from '../sprite.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

export const LAYER_LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const ROOM_SPRITE_SIZE = 64;
const FULL_TURN = 360;
const ROTATION_ANGLE = 45;
const OPAQUE = 255;

export interface Layer {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly alpha: number;
  readonly blend: Blend;
  readonly isClickThrough: boolean;
  readonly tag: string;
}

export interface FurnitureSize {
  readonly width: number;
  readonly length: number;
  readonly height: number;
}

export interface FurnitureArt {
  readonly name: string;
  readonly angle: number;
  readonly size: FurnitureSize;
  readonly rotations: readonly number[];
  readonly maskName: string;
  readonly directions: ReadonlyMap<number, readonly Layer[]>;
  readonly colors: ReadonlyMap<number, ReadonlyMap<number, number>>;
  readonly animations: ReadonlyMap<number, Animation>;
  readonly assets: ReadonlyMap<string, SpriteAsset>;
}

const BLENDS_BY_INK: Readonly<Record<string, Blend>> = {
  ADD: 'add',
  SUBTRACT: 'subtract',
  DARKEN: 'darken',
  33: 'add',
};

const PLAIN_LAYER: Layer = { x: 0, y: 0, z: 0, alpha: OPAQUE, blend: 'normal', isClickThrough: false, tag: '' };

const readBlend = (ink: unknown, fallback: Blend): Blend =>
  typeof ink === 'string' || typeof ink === 'number'
    ? (BLENDS_BY_INK[String(ink).toUpperCase()] ?? 'normal')
    : fallback;

const readLayer = ({ alpha, ignoreMouse, ink, tag, x, y, z }: JsonObject, fallback: Layer): Layer => ({
  x: readNumber(x, fallback.x),
  y: readNumber(y, fallback.y),
  z: readNumber(z, fallback.z),
  alpha: readNumber(alpha, fallback.alpha),
  blend: readBlend(ink, fallback.blend),
  isClickThrough: ignoreMouse === undefined ? fallback.isClickThrough : ignoreMouse === true,
  tag: readText(tag, fallback.tag),
});

const readLayers = (layers: unknown, fallbacks: readonly Layer[]): readonly Layer[] => {
  const overrides = readObject(layers);
  return fallbacks.map((fallback, layerIndex) => readLayer(readObject(overrides[layerIndex]), fallback));
};

const readLayerColors = ({ layers }: JsonObject): ReadonlyMap<number, number> =>
  mapNumberedEntries(layers, ({ color }) => readNumber(color, 0xffffff));

const readSize = (logic: unknown): FurnitureSize => {
  const { x, y, z } = readObject(readObject(readObject(logic)['model'])['dimensions']);
  return { width: readNumber(x, 1), length: readNumber(y, 1), height: readNumber(z, 0) };
};

const readRotations = (logic: unknown): readonly number[] => {
  const { directions } = readObject(readObject(logic)['model']);
  return Array.isArray(directions) ? directions.map((angle) => readNumber(angle, 0) / ROTATION_ANGLE) : [];
};

export const findRoomVisualization = (description: unknown): JsonObject | undefined =>
  readObjects(readObject(description)['visualizations']).find(({ size }) => size === ROOM_SPRITE_SIZE);

export const readFurnitureArt = (name: string, bundle: ArtBundle): FurnitureArt | undefined => {
  const { logic, name: ownName } = readObject(bundle.description);
  const visualization = findRoomVisualization(bundle.description);
  if (!visualization) return undefined;
  const { angle, animations, colors, directions, layerCount, layers } = visualization;
  const plainLayers = Array.from({ length: readNumber(layerCount, 0) }, () => PLAIN_LAYER);
  const commonLayers = readLayers(layers, plainLayers);
  return {
    name: readText(ownName, name),
    angle: readNumber(angle, FULL_TURN),
    size: readSize(logic),
    rotations: readRotations(logic),
    maskName: readText(readObject(logic)['maskType'], ''),
    directions: mapNumberedEntries(directions, (direction) => readLayers(direction['layers'], commonLayers)),
    colors: mapNumberedEntries(colors, readLayerColors),
    animations: readAnimations(animations),
    assets: readSpriteAssets(name, bundle),
  };
};

export const chooseDirection = ({ angle, directions }: FurnitureArt, rotation: number): number => {
  if (directions.has(rotation)) return rotation;
  const wantedAngle = rotation * ROTATION_ANGLE;
  let nearestDirection = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const direction of directions.keys()) {
    const turn = (direction * angle - wantedAngle + FULL_TURN) % FULL_TURN;
    const distance = Math.min(turn, FULL_TURN - turn);
    if (distance >= nearestDistance) continue;
    nearestDistance = distance;
    nearestDirection = direction;
  }
  return nearestDirection;
};
