import type { FriendRefusal } from '@volt/world';

const REFUSAL_MESSAGES: Readonly<Record<FriendRefusal, string>> = {
  listFull: 'Your friend list is full. Remove a friend first.',
  blockedByThem: 'This player has blocked you.',
  blockedByYou: 'You have blocked this player.',
  rejected: 'The hotel refused this.',
  notFriend: 'This player is not your friend.',
  offline: 'Your friend is offline.',
  outsideRooms: 'Your friend is not in a room.',
  followingForbidden: 'Your friend does not want to be followed.',
  sameRoom: 'Your friend is in this room.',
  nobodyAround: 'Nobody is in a room right now.',
};

export const describeFriendRefusal = (refusal: FriendRefusal): string => REFUSAL_MESSAGES[refusal];
