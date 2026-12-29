import { CREDITS_TYPE, type Reward } from '@volt/plugin-api';
import type { RewardView } from './generated/messages.ts';

const POINTS_TYPES: Readonly<Record<string, number>> = { Credits: CREDITS_TYPE, Duckets: 0, Diamonds: 5 };

export const readReward = ({ amount, badge, furniClientId, kind, wallFurni }: RewardView): Reward => {
  if (kind === 'Badge') return { kind: 'badge', code: badge };
  if (kind === 'Furni') return { kind: wallFurni ? 'wall' : 'floor', typeId: furniClientId, amount };
  return { kind: 'currency', pointsType: POINTS_TYPES[kind] ?? CREDITS_TYPE, amount };
};
