import { type Animation, readAnimations } from './furniture-animation.ts';
import { type FurniturePurpose, PURPOSES_BY_LOGIC } from './furniture-purpose.ts';
import { type JsonObject, mapNumberedEntries, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { Blend } from '../sprite.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

export const LAYER_LETTERS = 'abcdefghijklmnopqrstuvwxyz';
export const ROOM_SPRITE_SIZE = 64;
const ICON_SIZE = 1;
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

interface FurnitureSound {
  readonly sampleId: number;
  readonly hasRisingPitch: boolean;
}

export interface FurnitureArt {
  readonly name: string;
  readonly sound: FurnitureSound | undefined;
  readonly purpose: FurniturePurpose | undefined;
  readonly isGarmentBox: boolean;
  readonly credits: number;
  readonly hasGroupBadge: boolean;
  readonly link: string;
  readonly visualization: string;
  readonly angle: number;
  readonly size: FurnitureSize;
  readonly rotations: readonly number[];
  readonly maskName: string;
  readonly directions: ReadonlyMap<number, readonly Layer[]>;
  readonly colors: ReadonlyMap<number, ReadonlyMap<number, number>>;
  readonly animations: ReadonlyMap<number, Animation>;
  readonly assets: ReadonlyMap<string, SpriteAsset>;
  readonly iconLayers: readonly Layer[];
}

const GROUP_VISUALIZATION = 'furniture_guild_customized';
export const GROUP_BADGE_TAG = 'BADGE';
export const BILLBOARD_LAYER = 'branded_image';
const DEFAULT_NOTE_COLOR_NUMBER = 4;
const GARMENT_BOX_LOGIC = 'furniture_purchasable_clothing';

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

const readSound = (logic: unknown): FurnitureSound | undefined => {
  const { id, noPitch } = readObject(readObject(logic)['soundSample']);
  return typeof id === 'number' ? { sampleId: id, hasRisingPitch: noPitch !== true } : undefined;
};

const readRotations = (logic: unknown): readonly number[] => {
  const { directions } = readObject(readObject(logic)['model']);
  return Array.isArray(directions) ? directions.map((angle) => readNumber(angle, 0) / ROTATION_ANGLE) : [];
};

const findVisualization = (description: unknown, wantedSize: number): JsonObject | undefined =>
  readObjects(readObject(description)['visualizations']).find(({ size }) => size === wantedSize);

export const findRoomVisualization = (description: unknown): JsonObject | undefined =>
  findVisualization(description, ROOM_SPRITE_SIZE);

const readCommonLayers = ({ layerCount, layers }: JsonObject): readonly Layer[] =>
  readLayers(
    layers,
    Array.from({ length: readNumber(layerCount, 0) }, () => PLAIN_LAYER),
  );

export const readFurnitureArt = (name: string, bundle: ArtBundle): FurnitureArt | undefined => {
  const { logic, logicType, name: ownName, visualizationType } = readObject(bundle.description);
  const visualization = findRoomVisualization(bundle.description);
  if (!visualization) return undefined;
  const { angle, animations, colors, directions } = visualization;
  const commonLayers = readCommonLayers(visualization);
  return {
    name: readText(ownName, name),
    sound: readSound(logic),
    purpose: PURPOSES_BY_LOGIC[readText(logicType, '')],
    isGarmentBox: logicType === GARMENT_BOX_LOGIC,
    credits: Number(readObject(logic)['credits']) || 0,
    hasGroupBadge: visualizationType === GROUP_VISUALIZATION && commonLayers.some(({ tag }) => tag === GROUP_BADGE_TAG),
    link: readText(readObject(readObject(logic)['action'])['link'], ''),
    visualization: readText(visualizationType, ''),
    angle: readNumber(angle, FULL_TURN),
    size: readSize(logic),
    rotations: readRotations(logic),
    maskName: readText(readObject(logic)['maskType'], ''),
    directions: mapNumberedEntries(directions, (direction) => readLayers(direction['layers'], commonLayers)),
    colors: mapNumberedEntries(colors, readLayerColors),
    animations: readAnimations(animations),
    assets: readSpriteAssets(bundle),
    iconLayers: readCommonLayers(findVisualization(bundle.description, ICON_SIZE) ?? {}),
  };
};

export const findNoteColorNumber = ({ colors }: FurnitureArt, noteColor: string): number => {
  const tint = Number.parseInt(noteColor, 16);
  const match = colors.entries().find(([, tints]) => tints.get(0) === tint);
  return match?.[0] ?? DEFAULT_NOTE_COLOR_NUMBER;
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

export const isBillboard = ({ directions }: FurnitureArt): boolean =>
  directions.values().some((layers) => layers.some(({ tag }) => tag === BILLBOARD_LAYER));
