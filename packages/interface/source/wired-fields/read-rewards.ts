export interface Reward {
  readonly isBadge: boolean;
  readonly code: string;
  readonly chance: string;
}

const REWARD_SEPARATOR = ';';
const PART_SEPARATOR = ',';
const BADGE = '0';
const FURNITURE = '1';
const NO_CHANCE = '0';
const FULL_CHANCE = 100;

export const EMPTY_REWARD: Reward = { isBadge: false, code: '', chance: '' };

export const readRewards = (text: string): readonly Reward[] =>
  text
    .split(REWARD_SEPARATOR)
    .filter(Boolean)
    .map((written) => {
      const [kind, code = '', chance = ''] = written.split(PART_SEPARATOR);
      return { isBadge: kind === BADGE, code, chance };
    });

export const writeRewards = (rewards: readonly Reward[]): string =>
  rewards
    .filter(({ code }) => code !== '')
    .map(({ chance, code, isBadge }) => [isBadge ? BADGE : FURNITURE, code, chance || NO_CHANCE].join(PART_SEPARATOR))
    .join(REWARD_SEPARATOR);

export const findRewardProblem = (rewards: readonly Reward[], hasChances: boolean): string | undefined => {
  const used = rewards.filter(({ chance, code }) => code !== '' || (hasChances && chance !== ''));
  if (used.some(({ code }) => code === '')) return 'Give every reward a code.';
  if (!hasChances) return undefined;
  if (used.some(({ chance }) => !(Number(chance) >= 1 && Number(chance) <= FULL_CHANCE))) {
    return 'Give every reward a chance from 1 to 100.';
  }
  const total = used.reduce((sum, { chance }) => sum + Number(chance), 0);
  return total > FULL_CHANCE ? `The chances may add up to 100 at most. They are ${total} now.` : undefined;
};
