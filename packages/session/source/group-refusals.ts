import type { GroupNews } from '@volt/world';

type Refusals = Readonly<Record<number, GroupNews>>;

export const JOIN_REFUSALS: Refusals = {
  0: 'groupFull',
  1: 'tooManyGroups',
  2: 'groupClosed',
  3: 'groupClosed',
  4: 'clubNeededForMore',
  5: 'memberNeedsClub',
  6: 'memberInTooManyGroups',
};

export const EDIT_REFUSALS: Refusals = {
  0: 'roomTaken',
  1: 'nameRefused',
  2: 'clubNeededToFound',
  3: 'tooManyGroups',
};

export const MEMBER_REFUSALS: Refusals = { 0: 'notMember', 1: 'alreadyDeclined', 2: 'alreadyMember' };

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
