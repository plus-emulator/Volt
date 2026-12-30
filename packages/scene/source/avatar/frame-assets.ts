import type { SpriteAsset } from '../sprite-asset.ts';
import type { FigureAssets } from './figure-art.ts';

const LISTED_FRAMES = [0, 1, 2, 3];

interface FrameAssets {
  readonly frames: readonly (SpriteAsset | undefined)[];
  readonly frameCount: number;
}

const framesByBundle = new WeakMap<FigureAssets, Map<string, FrameAssets>>();

const listFrames = (assets: FigureAssets, name: string): FrameAssets => {
  const frames = LISTED_FRAMES.map((frameNumber) => assets.get(`${name}_${frameNumber}`));
  return {
    frames,
    frameCount: frames.reduce((count, frame, frameNumber) => count + (frame && frameNumber > 0 ? 1 : 0), 1),
  };
};

export const findFrameAssets = (assets: FigureAssets, name: string): FrameAssets => {
  const framesByName = framesByBundle.get(assets) ?? new Map<string, FrameAssets>();
  framesByBundle.set(assets, framesByName);
  const known = framesByName.get(name) ?? listFrames(assets, name);
  framesByName.set(name, known);
  return known;
};

export const findFrameAsset = (
  assets: FigureAssets | undefined,
  name: string,
  { assetName, frameNumber }: { readonly assetName: string; readonly frameNumber: number },
): SpriteAsset | undefined => {
  if (!assets) return undefined;
  const { frames } = findFrameAssets(assets, name);
  const asset = frameNumber < frames.length ? frames[frameNumber] : assets.get(`${name}_${frameNumber}`);
  if (asset || frameNumber === 0) return asset;
  return frames[frameNumber % findFrameAssets(assets, assetName).frameCount] ?? frames[0];
};
