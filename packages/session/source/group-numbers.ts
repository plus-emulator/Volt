export const GROUP_ACCESS_BY_NUMBER = ['open', 'request', 'closed'] as const;
export const LISTED_ROLES = ['none', 'member', 'administrator', 'owner'] as const;
export const MEMBER_ROLES = ['owner', 'administrator', 'member', 'requested', undefined, 'invited'] as const;
export const MEMBER_FILTERS = ['everyone', 'administrators', 'requested', undefined, 'invited'] as const;
export const GROUP_LISTS = ['joined', 'owned', 'administered', 'invitations', 'popular', 'newest'] as const;
export const GROUP_INVITATION_POLICIES = ['friends', 'relationships', 'nobody'] as const;
export const MEMBERS_DECORATE = 0;
export const ADMINISTRATORS_DECORATE = 1;
