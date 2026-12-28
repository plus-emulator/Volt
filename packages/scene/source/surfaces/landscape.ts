import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';
import { findTextureNames, readFirst } from './material-textures.ts';
import type { WallSide } from './wall-runs.ts';

const WHITE = 0xffffff;
const RANDOM_SEED = 131_071;
const RANDOM_STEPS = 10_000;

export type SidedAsset = Readonly<Record<WallSide, SpriteAsset | undefined>>;

interface Cloud {
  readonly asset: SpriteAsset;
  readonly x: number;
  readonly y: number;
  readonly tilesPerSecond: number;
}

export interface Landscape {
  readonly tint: number;
  readonly sky: SidedAsset | undefined;
  readonly clouds: readonly Cloud[];
  readonly skyline: SidedAsset | undefined;
}

const createRandom = (): (() => number) => {
  let seed = RANDOM_SEED;
  return () => {
    seed = Number((BigInt(seed) * 1_103_515_245n + 12_345n) & 0x7fffffffn);
    return (seed % RANDOM_STEPS) / RANDOM_STEPS;
  };
};

const readTint = (color: unknown): number =>
  typeof color === 'string' ? Number.parseInt(color.replace('#', ''), 16) : readNumber(color, WHITE);

const readClouds = (items: unknown, assets: ReadonlyMap<string, SpriteAsset>): readonly Cloud[] => {
  const random = createRandom();
  const readShare = (share: unknown): number => (random() * Number.parseFloat(readText(share, '0'))) / 100;
  return readObjects(items).flatMap(({ assetId, randomX, randomY, speedX }) => {
    const asset = assets.get(readText(assetId, ''));
    const place = { x: readShare(randomX), y: readShare(randomY) };
    return asset ? [{ asset, ...place, tilesPerSecond: readNumber(speedX, 0) }] : [];
  });
};

export const readLandscapes = (bundleName: string, bundle: ArtBundle): ReadonlyMap<string, Landscape> => {
  const assets = readSpriteAssets(bundleName, bundle);
  const section = readObject(readObject(bundle.description)['landscapeData']);
  const readMaterial = (layer: JsonObject | undefined): SidedAsset | undefined => {
    if (!layer) return undefined;
    const { north, west } = findTextureNames(section, layer['materialId']);
    return { west: assets.get(west), north: assets.get(north) };
  };
  const readLandscape = ({ animatedVisualization }: JsonObject): Landscape => {
    const layers = readObjects(readFirst(animatedVisualization)['allLayers']);
    const [skyLayer, skylineLayer] = layers.filter(({ materialId }) => materialId !== undefined);
    const colorLayer = layers.find(({ color }) => color !== undefined);
    return {
      tint: readTint(skyLayer?.['backgroundColor'] ?? colorLayer?.['color']),
      sky: readMaterial(skyLayer),
      clouds: readClouds(layers.find(({ items }) => items !== undefined)?.['items'], assets),
      skyline: readMaterial(skylineLayer),
    };
  };
  return new Map(readObjects(section['planes']).map((plane) => [readText(plane['id'], ''), readLandscape(plane)]));
};
