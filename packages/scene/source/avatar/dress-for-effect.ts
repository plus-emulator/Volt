import type { AvatarEffect } from './avatar-effect.ts';
import type { RegionPose } from './body-pose.ts';
import type { BodyRegion } from './figure-stacking.ts';
import type { FigurePart } from './wardrobe.ts';

export const EFFECT_BUNDLE = 'effect';
const WHITE = 0xffffff;

interface EffectPose {
  readonly pose: RegionPose;
  readonly effect: AvatarEffect | undefined;
}

const createEffectPart = (type: string, id: string, alpha = 1): FigurePart => ({
  type,
  id,
  alpha,
  tint: WHITE,
  bundleName: EFFECT_BUNDLE,
});

export const dressForEffect = (
  parts: readonly FigurePart[],
  region: BodyRegion,
  { effect, pose }: EffectPose,
): readonly FigurePart[] => {
  if (!effect) return parts;
  const { additions, hiddenTypes } = effect;
  const { partId, replacedParts } = pose;
  const replacedTypes = new Set<string>();
  const dressedParts = parts.flatMap((part) => {
    const replacement = replacedParts.get(part.type);
    if (replacement === undefined) return hiddenTypes.has(part.type) ? [] : [part];
    if (replacedTypes.has(part.type)) return [];
    replacedTypes.add(part.type);
    return [createEffectPart(part.type, replacement)];
  });
  return [
    ...dressedParts,
    ...additions
      .filter((addition) => addition.region === region.toLowerCase())
      .map((addition) => createEffectPart(addition.type, partId || addition.partId, addition.alpha)),
  ];
};
