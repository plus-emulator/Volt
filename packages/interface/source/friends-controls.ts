import type { Conversations, Friends, Relationship } from '@volt/world';

export interface FriendsControls {
  readonly friends: Friends;
  readonly conversations: Conversations;
  readonly searchPlayers: (query: string) => void;
  readonly meetPlayers: () => void;
  readonly requestFriendship: (playerName: string) => void;
  readonly acceptRequests: (playerIds: readonly number[]) => void;
  readonly declineRequest: (playerId: number) => void;
  readonly declineAllRequests: () => void;
  readonly remove: (friendIds: readonly number[]) => void;
  readonly follow: (friendId: number) => void;
  readonly changeRelationship: (friendId: number, relationship: Relationship) => void;
  readonly invite: (friendIds: readonly number[], text: string) => void;
  readonly openConversation: (friendId: number) => void;
  readonly leaveConversation: (friendId: number) => void;
  readonly requestPastMessages: (friendId: number) => void;
  readonly sendMessage: (friendId: number, text: string) => void;
  readonly sendHabbicon: (friendId: number, habbiconId: number) => void;
}
