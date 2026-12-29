import type { ForumVisibility } from '@volt/world';

export const FORUM_LISTS = ['active', 'popular', 'own'] as const;
export const FORUM_PAGE_SIZE = 20;
export const VISIBILITY_NUMBERS: Readonly<Record<ForumVisibility, number>> = { visible: 1, hidden: 10, removed: 20 };
