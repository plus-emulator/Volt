import type { Forum, ForumVisibility } from '@volt/world';

export const canChangeVisibility = ({ canModerate, isStaff }: Forum, visibility: ForumVisibility): boolean =>
  canModerate && (isStaff || visibility !== 'removed');
