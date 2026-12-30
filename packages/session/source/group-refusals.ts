import type { GroupNews } from '@volt/world';

type Refusals = Readonly<Record<number, GroupNews>>;

export const ANSWER_REFUSALS: Refusals = {
  4: 'groupFull',
  5: 'tooManyGroups',
  6: 'clubNeededForMore',
  9: 'alreadyMember',
};

export const INVITATION_REFUSALS: Refusals = {
  3: 'notAllowed',
  4: 'groupFull',
  5: 'memberInTooManyGroups',
  6: 'memberNeedsClub',
  9: 'alreadyMember',
  11: 'invitationsRefused',
  12: 'alreadyInvited',
  13: 'notFriend',
  14: 'tooManyInvitations',
  15: 'blocked',
  16: 'ownerInvitesOnly',
};
