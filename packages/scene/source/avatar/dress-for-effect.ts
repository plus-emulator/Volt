import type { Posture } from '@volt/world';
import type { AvatarEffect } from './avatar-effect.ts';
import type { RegionPose } from './body-pose.ts';
import { type BodyRegion, stackPartTypes } from './figure-stacking.ts';
import type { FigurePart } from './wardrobe.ts';
import { WHITE } from '../sprite.ts';

export const EFFECT_BUNDLE = 'effect';

interface DressedPose {
  readonly region: BodyRegion;
  readonly posture: Posture;
  readonly pose: RegionPose;
  readonly effect: AvatarEffect | undefined;
}

export type PartsByType = ReadonlyMap<string, readonly FigurePart[]>;

const createEffectPart = (type: string, id: string, alpha = 1): FigurePart => ({
  type,
  id,
  alpha,
  tint: WHITE,
  bundleName: EFFECT_BUNDLE,
});

export const dressForEffect = (
  partsByType: PartsByType,
  { effect, pose, posture, region }: DressedPose,
): readonly FigurePart[] => {
  const wornParts = stackPartTypes(region, posture).flatMap((type) => {
    const replacement = pose.replacedParts.get(type);
    if (replacement !== undefined) return [createEffectPart(type, replacement)];
    return effect?.hiddenTypes.has(type) ? [] : (partsByType.get(type) ?? []);
  });
  if (!effect) return wornParts;
  return [
    ...wornParts,
    ...effect.additions
      .filter((addition) => addition.region === region.toLowerCase())
      .map((addition) => createEffectPart(addition.type, pose.partId || addition.partId, addition.alpha)),
  ];
};
