import type { Friend as FriendEntry, MessageContent } from '@volt/protocol';
import {
  type Announcements,
  type ConversationLine,
  type Conversations,
  type Friend,
  type FriendNews,
  type FriendRefusal,
  type Friends,
  type MessageRefusal,
  type Player,
  type Preferences,
  RELATIONSHIPS,
} from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export interface FriendsWorld {
  readonly announcements: Announcements;
  readonly preferences: Preferences;
  readonly friends: Friends;
  readonly conversations: Conversations;
  readonly player: Player;
}

interface MessageEntry {
  readonly id: string;
  readonly content: MessageContent;
  readonly secondsAgo: number;
  readonly senderId: number;
}

const FOLLOW_REFUSALS: readonly FriendRefusal[] = ['notFriend', 'offline', 'outsideRooms', 'followingForbidden'];

const NEWS_KINDS: readonly FriendNews['kind'][] = ['eventStarted', 'achieved', 'questFinished'];

const REQUEST_REFUSALS: ReadonlyMap<number, FriendRefusal> = new Map([
  [7, 'blockedByThem'],
  [8, 'blockedByYou'],
]);

const MESSAGE_REFUSALS: ReadonlyMap<number, MessageRefusal['reason']> = new Map([
  [3, 'friendMuted'],
  [4, 'playerMuted'],
  [5, 'offline'],
  [6, 'notFriend'],
  [7, 'busy'],
  [10, 'undelivered'],
]);

const MILLISECONDS_PER_SECOND = 1000;

const readFriend = ({ category, figure, id, isOnline, motto, name, relationship }: FriendEntry): Friend => ({
  id,
  name,
  figure,
  motto,
  isOnline,
  categoryId: category,
  relationship: RELATIONSHIPS[relationship] ?? 'none',
});

const readLine = ({ content, id, secondsAgo, senderId }: MessageEntry, friendId: number): ConversationLine => ({
  kind: 'message',
  id,
  confirmationId: 0,
  text: content.text,
  habbiconId: content.habbiconId,
  isOwn: senderId !== friendId,
  isWaiting: false,
  sentAt: Date.now() - secondsAgo * MILLISECONDS_PER_SECOND,
  refusal: undefined,
});

const announceArrival = ({ announcements, friends, preferences }: FriendsWorld, friend: Friend): void => {
  const isArriving = friend.isOnline && friends.friendsById.get(friend.id)?.isOnline === false;
  const isWanted =
    preferences.onlineNotice === 'everyone' ||
    (preferences.onlineNotice === 'relationships' && friend.relationship !== 'none');
  if (isArriving && isWanted) announcements.add({ kind: 'friendOnline', name: friend.name });
};

const describeFriend = (world: FriendsWorld, entry: FriendEntry): void => {
  const friend = readFriend(entry);
  announceArrival(world, friend);
  world.friends.describe([friend]);
};

const FRIENDS_PACKET_APPLIERS: PacketAppliers<FriendsWorld> = {
  friendLimits: ({ friends }, { categories, limit }) => {
    friends.limit(limit);
    friends.listCategories(categories);
  },
  friendsListed: ({ friends }, packet) => friends.describe(packet.friends.map(readFriend)),
  friendsChanged: (world, { categories, changes }) => {
    const { conversations, friends } = world;
    friends.listCategories(categories);
    for (const change of changes) {
      if (change.kind === 'described') describeFriend(world, change.friend);
      else {
        friends.remove(change.friendId);
        conversations.forget(change.friendId);
      }
    }
  },
  friendRequestsListed: ({ friends }, { requests }) => friends.listRequests(requests),
  friendRequestReceived: ({ friends }, { figure, name, playerId }) => friends.addRequest({ playerId, name, figure }),
  friendMeetingAnswered: ({ announcements }, { isFound }) => {
    if (!isFound) announcements.add({ kind: 'friendRefused', reason: 'nobodyAround' });
  },
  friendNewsReceived: ({ friends }, { friendId, news, subject }) => {
    const kind = NEWS_KINDS[news];
    if (kind) friends.receiveNews(Number(friendId), { kind, subject });
  },
  friendRequestRefused: ({ announcements, friends }, { reason }) => {
    friends.forgetLastAsked();
    announcements.add({ kind: 'friendRefused', reason: REQUEST_REFUSALS.get(reason) ?? 'rejected' });
  },
  followRefused: ({ announcements }, { reason }) =>
    announcements.add({ kind: 'friendRefused', reason: FOLLOW_REFUSALS[reason] ?? 'rejected' }),
  playersFound: ({ friends, player }, packet) =>
    friends.findPlayers([...packet.friends, ...packet.strangers].filter(({ id }) => id !== player.details?.id)),
  privateMessageReceived: ({ conversations }, packet) =>
    conversations.receive(packet.friendId, {
      ...readLine(packet, packet.friendId),
      confirmationId: packet.confirmationId,
    }),
  privateMessageRefused: ({ conversations }, { detail, friendId, reason }) =>
    conversations.refuse(friendId, { reason: MESSAGE_REFUSALS.get(reason) ?? 'rejected', detail }),
  pastMessagesListed: ({ conversations }, { friendId, messages }) =>
    conversations.receiveHistory(
      friendId,
      messages.map((message) => readLine(message, friendId)),
    ),
  invitationReceived: ({ conversations }, { friendId, text }) =>
    conversations.receive(friendId, {
      kind: 'invitation',
      id: '',
      confirmationId: 0,
      text,
      habbiconId: 0,
      isOwn: false,
      isWaiting: false,
      sentAt: Date.now(),
      refusal: undefined,
    }),
};

export const applyFriendsPacket = <Kind extends keyof PacketByKind>(
  world: FriendsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => FRIENDS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
