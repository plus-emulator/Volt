import type { Quest } from '@volt/world';

type DayStage = 'open' | 'later' | 'completed' | 'missed';

export interface CalendarDay {
  readonly number: number;
  readonly stage: DayStage;
  readonly quest: Quest | undefined;
}

const SHOWN_LATER_DAYS = 2;

const findStage = (quest: Quest | undefined, number: number, today: number): DayStage => {
  if (number > today) return 'later';
  if (!quest) return 'missed';
  return quest.id < 1 ? 'completed' : 'open';
};

export const findToday = (quests: readonly Quest[]): number => Math.max(0, ...quests.map(({ order }) => order));

export const listCalendarDays = (quests: readonly Quest[], dayCount: number): readonly CalendarDay[] => {
  const today = findToday(quests);
  const questsByDay = new Map(quests.map((quest) => [quest.order, quest]));
  return Array.from({ length: Math.min(dayCount, today + SHOWN_LATER_DAYS) }, (_day, position) => {
    const number = position + 1;
    const quest = questsByDay.get(number);
    return { number, quest, stage: findStage(quest, number, today) };
  });
};
