import { type ArtBundle, type AvatarEffect, borrowEffectArt, readAvatarEffect } from '@volt/scene';

interface EffectSources {
  readonly names: readonly string[];
  readonly loadBundle: (name: string) => Promise<ArtBundle>;
}

const readEffect = async (
  effectNumber: number,
  { loadBundle, names }: EffectSources,
): Promise<AvatarEffect | undefined> => {
  const name = names[effectNumber];
  return name ? readAvatarEffect(name, await loadBundle(name)) : undefined;
};

export const loadEffectArt = async (
  effectNumber: number,
  sources: EffectSources,
): Promise<AvatarEffect | undefined> => {
  const effect = await readEffect(effectNumber, sources);
  if (!effect) return undefined;
  const lenderNumbers = [...effect.artEffectNumbers].filter((lenderNumber) => lenderNumber !== effectNumber);
  const lenders = await Promise.all(lenderNumbers.map((lenderNumber) => readEffect(lenderNumber, sources)));
  return borrowEffectArt(
    effect,
    lenders.filter((lender) => lender !== undefined),
  );
};
