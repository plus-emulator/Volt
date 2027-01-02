import type { Reward } from '@volt/plugin-api';
import type { RewardLine } from './generated/messages.ts';

export const SECONDS_PER_MINUTE = 60;

export const readReward = (line: RewardLine): Reward => {
  const { amount, badge, currency, effectId, effectSeconds, furniClientId, kind, wallFurni } = line;
  if (kind === 'Badge') return { kind: 'badge', code: badge };
  if (kind === 'Furni') return { kind: wallFurni ? 'wall' : 'floor', typeId: furniClientId, amount };
  if (kind === 'Currency') return { kind: 'currency', pointsType: currency, amount };
  const minutes = Math.max(1, Math.round(effectSeconds / SECONDS_PER_MINUTE));
  return { kind: 'effect', typeId: effectId, minutes };
};
