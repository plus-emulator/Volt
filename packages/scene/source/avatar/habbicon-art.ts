import { readNumber, readObject, readObjects, readText } from '../json-object.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

interface HabbiconStep {
  readonly asset: SpriteAsset;
  readonly milliseconds: number;
}

export interface HabbiconArt {
  readonly still: SpriteAsset;
  readonly steps: readonly HabbiconStep[];
  readonly isFacingLeft: boolean;
}

export const readHabbicons = (bundle: ArtBundle): ReadonlyMap<number, HabbiconArt> => {
  const assets = readSpriteAssets(bundle);
  const entries = Object.entries(readObject(readObject(bundle.description)['habbicons']));
  return new Map(
    entries.flatMap(([id, value]) => {
      const { isFacingLeft, steps } = readObject(value);
      const still = assets.get(id);
      if (!still) return [];
      const readSteps = readObjects(steps).flatMap(({ frame, milliseconds }) => {
        const asset = assets.get(readText(frame, ''));
        return asset ? [{ asset, milliseconds: readNumber(milliseconds, 0) }] : [];
      });
      return [[Number(id), { still, steps: readSteps, isFacingLeft: isFacingLeft === true }] as const];
    }),
  );
};
