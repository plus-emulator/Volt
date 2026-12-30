import type { ForumAudience } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

const AUDIENCE_KEYS = {
  everyone: 'groupforum.permissions.option_all',
  members: 'groupforum.permissions.option_group_members',
  administrators: 'groupforum.permissions.option_group_admins',
  owner: 'groupforum.permissions.option_owner',
} as const;
const REFUSAL_KEYS = {
  everyone: undefined,
  members: 'groupforum.view.error.not_member',
  administrators: 'groupforum.view.error.not_admin',
  owner: 'groupforum.view.error.not_owner',
} as const;

type ForumOperation = 'post_in_locked' | 'post_message' | 'post_thread' | 'read';

export const describeAudience = (readText: TextReader, audience: ForumAudience): string =>
  readText(AUDIENCE_KEYS[audience]);

export const describeRefusal = (readText: TextReader, audience: ForumAudience, operation: ForumOperation): string => {
  const refusalKey = REFUSAL_KEYS[audience];
  return refusalKey
    ? readText(refusalKey, { operation: readText(`groupforum.view.error.operation_${operation}`) })
    : '';
};
