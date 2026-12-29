import type { GroupNews } from '@volt/world';

const GROUP_NEWS_MESSAGES: Readonly<Record<GroupNews, string>> = {
  invited: 'You are invited to a group:',
  invitationSent: 'The invitation is on its way.',
  membershipRequested: 'Asks to join your group:',
  groupFull: 'This group is full.',
  tooManyGroups: 'You are in as many groups as you can be. Leave one first.',
  groupClosed: 'This group is closed.',
  clubNeededForMore: 'You need the club to be in more groups.',
  memberNeedsClub: 'This player needs the club to be in more groups.',
  memberInTooManyGroups: 'This player is in as many groups as they can be.',
  roomTaken: 'This room already belongs to a group.',
  nameRefused: 'The hotel does not accept this name.',
  clubNeededToFound: 'You need the club to found a group.',
  notMember: 'This player is not in the group any more.',
  alreadyDeclined: 'This request was already declined or taken back.',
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

export const describeGroupNews = (news: GroupNews, name: string): string =>
  `${GROUP_NEWS_MESSAGES[news]} ${name}`.trimEnd();
