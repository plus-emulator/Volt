import {
  encodeAcceptFriendRequests,
  encodeChangeRelationship,
  encodeDeclineFriendRequests,
  encodeFollowFriend,
  encodeInviteFriends,
  encodeMeetPlayers,
  encodeRemoveFriends,
  encodeRequestFriendRequests,
  encodeRequestFriends,
  encodeRequestFriendship,
  encodeRequestPastMessages,
  encodeSearchPlayers,
  encodeSendHabbicon,
  encodeSendPrivateMessage,
} from '@volt/protocol';
import {
  type Announcements,
  type Conversations,
  findPlayerAvatar,
  type Friends,
  type Relationship,
  RELATIONSHIPS,
  type Room,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const MOST_ACCEPTED_AT_ONCE = 50;
const MOST_REMOVED_AT_ONCE = 100;
const OWN_LIST_FULL = 1;

interface FriendsSurroundings {
  readonly announcements: Announcements;
  readonly friends: Friends;
  readonly conversations: Conversations;
  readonly room: Room;
}

export class FriendCommands {
  readonly friends: Friends;
  readonly conversations: Conversations;
  readonly #announcements: Announcements;
  readonly #room: Room;
  readonly #send: PacketSender;

  constructor({ announcements, conversations, friends, room }: FriendsSurroundings, send: PacketSender) {
    this.friends = friends;
    this.conversations = conversations;
    this.#announcements = announcements;
    this.#room = room;
    this.#send = send;
  }

  readonly requestEverything = (): void => {
    this.#send(encodeRequestFriends());
    this.#send(encodeRequestFriendRequests());
  };

  readonly searchPlayers = (query: string): void => {
    this.#send(encodeSearchPlayers({ query }));
  };

  readonly meetPlayers = (): void => {
    this.#send(encodeMeetPlayers());
  };

  readonly requestFriendship = (playerName: string): void => {
    if (!this.friends.hasRoomFor(1)) {
      this.#refuseFullList();
      return;
    }
    this.friends.ask(playerName);
    this.#send(encodeRequestFriendship({ playerName }));
  };

  readonly acceptRequests = (playerIds: readonly number[]): void => {
    if (!this.friends.hasRoomFor(playerIds.length)) {
      this.#refuseFullList();
      return;
    }
    for (let start = 0; start < playerIds.length; start += MOST_ACCEPTED_AT_ONCE) {
      this.#send(encodeAcceptFriendRequests({ playerIds: playerIds.slice(start, start + MOST_ACCEPTED_AT_ONCE) }));
    }
  };

  readonly declineRequest = (playerId: number): void => {
    this.friends.forgetRequest(playerId);
    this.#send(encodeDeclineFriendRequests({ hasAll: false, playerIds: [playerId] }));
  };

  readonly declineAllRequests = (): void => {
    this.friends.listRequests([]);
    this.#send(encodeDeclineFriendRequests({ hasAll: true, playerIds: [] }));
  };

  readonly remove = (friendIds: readonly number[]): void => {
    for (let start = 0; start < friendIds.length; start += MOST_REMOVED_AT_ONCE) {
      this.#send(encodeRemoveFriends({ friendIds: friendIds.slice(start, start + MOST_REMOVED_AT_ONCE) }));
    }
  };

  readonly follow = (friendId: number): void => {
    if (findPlayerAvatar(this.#room.avatars, friendId)) this.#announcements.add({ kind: 'friendInSameRoom' });
    else this.#send(encodeFollowFriend({ friendId }));
  };

  readonly changeRelationship = (friendId: number, relationship: Relationship): void => {
    this.#send(encodeChangeRelationship({ friendId, relationship: RELATIONSHIPS.indexOf(relationship) }));
  };

  readonly invite = (friendIds: readonly number[], text: string): void => {
    this.#send(encodeInviteFriends({ friendIds, text }));
  };

  readonly openConversation = (friendId: number): void => {
    this.conversations.open(friendId);
    if (this.conversations.find(friendId).history === 'unasked') this.requestPastMessages(friendId);
  };

  readonly leaveConversation = (friendId: number): void => {
    this.conversations.forget(friendId);
    const { openFriendId } = this.conversations;
    if (openFriendId !== undefined) this.openConversation(openFriendId);
  };

  readonly requestPastMessages = (friendId: number): void => {
    const beforeMessageId = this.conversations.startHistory(friendId);
    if (beforeMessageId !== undefined) this.#send(encodeRequestPastMessages({ friendId, beforeMessageId }));
  };

  readonly sendMessage = (friendId: number, text: string): void => {
    const confirmationId = this.conversations.startMessage(friendId, {
      text,
      habbiconId: 0,
      isSentOffline: this.#isOffline(friendId),
    });
    this.#send(encodeSendPrivateMessage({ friendId, text, confirmationId }));
  };

  readonly sendHabbicon = (friendId: number, habbiconId: number): void => {
    const confirmationId = this.conversations.startMessage(friendId, {
      text: '',
      habbiconId,
      isSentOffline: this.#isOffline(friendId),
    });
    this.#send(encodeSendHabbicon({ friendId, habbiconId, confirmationId }));
  };

  #isOffline(friendId: number): boolean {
    return this.friends.friendsById.get(friendId)?.isOnline === false;
  }

  #refuseFullList(): void {
    this.#announcements.add({ kind: 'refused', action: 'befriending', reason: OWN_LIST_FULL });
  }
}
