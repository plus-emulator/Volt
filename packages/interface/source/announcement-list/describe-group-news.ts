import type { GroupNews } from '@volt/world';
import type { Wording } from '../window-texts.tsx';

const GROUP_NEWS_MESSAGES: Readonly<Record<GroupNews, Wording>> = {
  invited: 'You are invited to a group:',
  invitationSent: 'The invitation is on its way.',
  membershipRequested: 'Asks to join your group:',
  groupFull: { key: 'group.joinfail.0' },
  tooManyGroups: { key: 'group.joinfail.1' },
  clubNeededForMore: 'You need the club to be in more groups.',
  memberNeedsClub: { key: 'group.joinfail.5' },
  memberInTooManyGroups: { key: 'group.joinfail.6' },
  alreadyMember: 'This player is already in the group.',
  unavailable: 'That is not possible any more.',
  notAllowed: 'You may not do this in this group.',
  alreadyInvited: 'This player already has an invitation to this group.',
  notFriend: 'You can only invite your friends.',
  invitationsRefused: 'This player does not accept your group invitations.',
  tooManyInvitations: 'You sent many invitations. Wait two minutes.',
  blocked: 'You cannot invite this player.',
  ownerInvitesOnly: 'Only the owner may invite players to this group.',
};

export const describeGroupNews = (news: GroupNews, name: string): Wording => {
  const message = GROUP_NEWS_MESSAGES[news];
  return typeof message === 'string' ? `${message} ${name}`.trimEnd() : message;
};
