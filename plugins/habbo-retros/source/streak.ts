import type { RewardLine, StateMessage } from './generated/messages.ts';

interface StreakDay {
  readonly day: number;
  readonly bonus: RewardLine | undefined;
}

const MOST_SHOWN_DAYS = 7;
const LONGEST_SEARCH_DAYS = 365;

export const listBonus = ({ milestones }: StateMessage, day: number): readonly RewardLine[] =>
  milestones
    .flatMap(({ rewards }) => rewards)
    .filter((reward) => day === reward.day || (reward.repeat && day % reward.day === 0));

export const findBonusDay = (state: StateMessage): number | undefined =>
  Array.from({ length: LONGEST_SEARCH_DAYS }, (_day, distance) => state.nextDay + distance).find(
    (day) => listBonus(state, day).length > 0,
  );

export const listStreakDays = (state: StateMessage): readonly StreakDay[] => {
  const furthestDay = state.nextDay + MOST_SHOWN_DAYS - 1;
  const lastDay = Math.min(findBonusDay(state) ?? furthestDay, furthestDay);
  const firstDay = Math.max(1, lastDay - MOST_SHOWN_DAYS + 1);
  return Array.from({ length: lastDay - firstDay + 1 }, (_day, distance) => {
    const day = firstDay + distance;
    return { day, bonus: listBonus(state, day)[0] };
  });
};
