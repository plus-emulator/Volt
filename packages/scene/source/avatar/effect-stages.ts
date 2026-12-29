import type { Avatar } from '@volt/world';

const SPLASH_MILLISECONDS = 500;
const SWIMMING_BY_SPLASH: ReadonlyMap<number, number> = new Map([
  [28, 29],
  [184, 185],
]);
const SPLASH_BY_SWIMMING: ReadonlyMap<number, number> = new Map([
  [29, 28],
  [185, 184],
]);

export interface EffectStage {
  readonly effectNumber: number;
  readonly milliseconds: number;
}

export const planEffect = (
  playedNumber: number,
  { effectDelay, effectNumber }: Pick<Avatar, 'effectDelay' | 'effectNumber'>,
): readonly EffectStage[] => {
  const swimming = SWIMMING_BY_SPLASH.get(effectNumber);
  const splash = swimming === undefined ? SPLASH_BY_SWIMMING.get(playedNumber) : effectNumber;
  const lastStage = { effectNumber: swimming ?? effectNumber, milliseconds: Number.POSITIVE_INFINITY };
  if (splash !== undefined) return [{ effectNumber: splash, milliseconds: SPLASH_MILLISECONDS }, lastStage];
  return effectDelay > 0 ? [{ effectNumber: playedNumber, milliseconds: effectDelay }, lastStage] : [lastStage];
};
