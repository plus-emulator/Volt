import { type Achievement, countReachedLevels } from '@volt/world';

export interface CategoryGroup {
  readonly category: string;
  readonly achievements: readonly Achievement[];
}

const ARCHIVED = 2;
const CONTROLLED_BY_WIRED = 4;
const ARCHIVE = 'archive';
const LAST_CATEGORIES = ['misc', ARCHIVE];

export const WIRED_GAMES = 'wired_games';

const findShownCategory = ({ category, state }: Achievement): string => {
  if (state === CONTROLLED_BY_WIRED && category !== WIRED_GAMES) return '';
  return state === ARCHIVED && category ? ARCHIVE : category;
};

export const groupByCategory = (achievements: readonly Achievement[]): readonly CategoryGroup[] => {
  const groups = Map.groupBy(achievements, findShownCategory);
  const first = [...groups.keys()].filter((category) => category && !LAST_CATEGORIES.includes(category));
  const last = LAST_CATEGORIES.filter((category) => category === ARCHIVE || groups.has(category));
  return [...first, ...last].map((category) => ({ category, achievements: groups.get(category) ?? [] }));
};

export const countReached = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + countReachedLevels(achievement), 0);

export const countLevels = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + achievement.levelCount, 0);
