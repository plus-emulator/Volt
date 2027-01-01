import type { ConversationLine, Conversations, Friends, Relationship } from '@volt/world';
import { type Accessor, createSignal, flush } from 'solid-js';

interface FriendCommands {
  readonly searchPlayers: (query: string) => void;
  readonly meetPlayers: () => void;
  readonly requestFriendship: (playerName: string) => void;
  readonly acceptRequests: (playerIds: readonly number[]) => void;
  readonly declineRequest: (playerId: number) => void;
  readonly declineAllRequests: () => void;
  readonly remove: (friendIds: readonly number[]) => void;
  readonly follow: (friendId: number) => void;
  readonly forgetNews: (friendId: number) => void;
  readonly changeRelationship: (friendId: number, relationship: Relationship) => void;
  readonly invite: (friendIds: readonly number[], text: string) => void;
  readonly readConversation: (friendId: number) => void;
  readonly leaveConversation: (friendId: number) => void;
  readonly signalUnseenLine: (friendId: number, kind: ConversationLine['kind']) => void;
  readonly requestPastMessages: (friendId: number) => void;
  readonly sendMessage: (friendId: number, text: string) => void;
  readonly sendHabbicon: (friendId: number, habbiconId: number) => void;
}

export interface ConversationWindow {
  readonly currentFriendId: Accessor<number | undefined>;
  readonly isOpen: Accessor<boolean>;
  readonly open: (friendId: number) => void;
  readonly close: () => void;
}

export interface FriendsControls {
  readonly friends: Friends;
  readonly conversations: Conversations;
  readonly commands: FriendCommands;
  readonly conversationWindow: ConversationWindow;
}

export const createConversationWindow = (
  conversations: Conversations,
  commands: Pick<FriendCommands, 'readConversation' | 'signalUnseenLine'>,
): ConversationWindow => {
  const [currentFriendId, setCurrentFriendId] = createSignal<number>();
  const [isOpen, setIsOpen] = createSignal(false);
  const show = (friendId: number | undefined, isShown: boolean): void =>
    flush(() => {
      setCurrentFriendId(friendId);
      setIsOpen(isShown);
    });
  const open = (friendId: number): void => {
    commands.readConversation(friendId);
    show(friendId, true);
  };
  const showFirst = (): void => {
    const [firstFriendId] = conversations.friendIds;
    if (firstFriendId !== undefined && isOpen()) open(firstFriendId);
    else show(firstFriendId, false);
  };
  const receive = (friendId: number, lineKind: ConversationLine['kind']): void => {
    if (!isOpen()) commands.signalUnseenLine(friendId, lineKind);
    else if (friendId === currentFriendId()) commands.readConversation(friendId);
  };
  conversations.subscribe((change) => {
    if (!change) return;
    if (change.kind === 'started' && !isOpen()) show(change.friendId, false);
    if (change.kind === 'left' && change.friendId === currentFriendId()) showFirst();
    if (change.kind === 'received') receive(change.friendId, change.lineKind);
  });
  return { currentFriendId, isOpen, open, close: () => show(currentFriendId(), false) };
};
