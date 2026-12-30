import type { ForumMessage, ForumThread } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

export const describeModeration = (
  readText: TextReader,
  thing: 'message' | 'thread',
  { moderatorName, visibility }: Pick<ForumMessage | ForumThread, 'moderatorName' | 'visibility'>,
): string => {
  if (visibility === 'visible') return '';
  return visibility === 'hidden'
    ? readText(`groupforum.view.${thing}_hidden_by_admin`, { admin_name: moderatorName })
    : readText(`groupforum.view.${thing}_hidden_by_staff`);
};
