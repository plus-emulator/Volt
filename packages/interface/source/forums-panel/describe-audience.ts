import type { ForumAudience } from '@volt/world';

const AUDIENCE_NAMES: Readonly<Record<ForumAudience, string>> = {
  everyone: 'everyone',
  members: 'members of the group',
  administrators: 'administrators of the group',
  owner: 'the owner of the group',
};

export const describeAudience = (audience: ForumAudience): string => AUDIENCE_NAMES[audience];
