import type { WiredRewardResult } from '@volt/world';

const RESULT_MESSAGES: Readonly<Record<WiredRewardResult, string>> = {
  won: 'You received a reward! Look in your inventory.',
  allGiven: 'All rewards have been given away.',
  tooSoon: 'You already received a reward here.',
  unlucky: 'No reward this time. Try again!',
  unavailable: 'There is no reward for you here.',
};

export const describeWiredReward = (result: WiredRewardResult): string => RESULT_MESSAGES[result];
