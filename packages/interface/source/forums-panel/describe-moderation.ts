import type { ForumMessage, ForumThread } from '@volt/world';

export const describeModeration = ({
  moderatorName,
  visibility,
}: Pick<ForumMessage | ForumThread, 'moderatorName' | 'visibility'>): string => {
  if (visibility === 'visible') return '';
  return visibility === 'hidden' ? `Hidden by ${moderatorName}` : 'Hidden by the hotel staff';
};
