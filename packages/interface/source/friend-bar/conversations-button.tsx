import type { Conversations } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

const findNextFriendId = (conversations: Conversations): number | undefined =>
  conversations.friendIds.find((friendId) => conversations.find(friendId).unreadCount > 0) ??
  conversations.friendIds.at(-1);

export const ConversationsButton = (props: { readonly controls: FriendsControls }) => {
  const { conversations, openConversation } = props.controls;
  const nextFriendId = followSource(conversations, findNextFriendId);
  const isOpen = followSource(conversations, ({ openFriendId }) => openFriendId !== undefined);
  const unreadCount = followSource(conversations, (source) => source.unreadCount);
  return (
    <Show when={nextFriendId()}>
      {(friendId) => (
        <ToolbarButton
          icon={<ArtIcon name="conversations" title="Chats" />}
          iconAt={[0, 0]}
          title="Chats"
          isPressed={isOpen()}
          onPress={() => (isOpen() ? conversations.close() : openConversation(friendId()))}
        >
          <CountBadge count={unreadCount()} label="unread messages" />
        </ToolbarButton>
      )}
    </Show>
  );
};
