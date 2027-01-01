import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import styles from './friend-bar.module.css';

export const ConversationsButton = (props: { readonly controls: FriendsControls }) => {
  const { conversations, openConversation } = props.controls;
  const currentFriendId = followSource(conversations, (source) => source.currentFriendId);
  const isOpen = followSource(conversations, ({ openFriendId }) => openFriendId !== undefined);
  const unreadCount = followSource(conversations, (source) => source.unreadCount);
  return (
    <Show when={currentFriendId()}>
      {(friendId) => (
        <ToolbarButton
          icon={
            <span class={unreadCount() > 0 && styles['calling']}>
              <ArtIcon name="conversations" title="Chats" />
            </span>
          }
          iconAt={[0, 0]}
          title="Chats"
          isPressed={isOpen()}
          onPress={() => (isOpen() ? conversations.close() : openConversation(friendId()))}
        >
          <Show when={unreadCount() > 0}>
            <HiddenText>{unreadCount()} unread messages</HiddenText>
          </Show>
        </ToolbarButton>
      )}
    </Show>
  );
};
