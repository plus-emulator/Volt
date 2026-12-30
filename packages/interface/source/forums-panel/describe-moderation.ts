import type { Forum, ForumMessage, ForumThread } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

type Hideable = Pick<ForumMessage | ForumThread, 'moderatorName' | 'visibility'>;

export const canRead = ({ isStaff, refusals }: Forum, { visibility }: Hideable): boolean =>
  visibility === 'visible' || isStaff || (visibility === 'hidden' && !refusals.moderate);

export const canChangeVisibility = ({ isStaff, refusals }: Forum, { visibility }: Hideable): boolean =>
  !refusals.moderate && (isStaff || visibility !== 'removed');

export const describeModeration = (
  readText: TextReader,
  thing: 'message' | 'thread',
  { moderatorName, visibility }: Hideable,
): string =>
  visibility === 'hidden'
    ? readText(`groupforum.view.${thing}_hidden_by_admin`, { admin_name: moderatorName })
    : readText(`groupforum.view.${thing}_hidden_by_staff`);
