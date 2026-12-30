import type { SpriteAsset } from '../sprite-asset.ts';
import type { FigureAssets } from './figure-art.ts';

const LATER_FRAMES = [1, 2, 3];

const frameCountsByBundle = new WeakMap<FigureAssets, Map<string, number>>();

export const countFrames = (assets: FigureAssets, name: string): number => {
  const frameCounts = frameCountsByBundle.get(assets) ?? new Map<string, number>();
  frameCountsByBundle.set(assets, frameCounts);
  const knownCount = frameCounts.get(name);
  if (knownCount !== undefined) return knownCount;
  const count = 1 + LATER_FRAMES.filter((frameNumber) => assets.has(`${name}_${frameNumber}`)).length;
  frameCounts.set(name, count);
  return count;
};

export const findFrameAsset = (
  assets: FigureAssets | undefined,
  name: string,
  { assetName, frameNumber }: { readonly assetName: string; readonly frameNumber: number },
): SpriteAsset | undefined => {
  const asset = assets?.get(`${name}_${frameNumber}`);
  if (!assets || asset || frameNumber === 0) return asset;
  return assets.get(`${name}_${frameNumber % countFrames(assets, assetName)}`) ?? assets.get(`${name}_0`);
};
