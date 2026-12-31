import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import styles from './conversations-button.module.css';

interface ConversationsButtonProps {
  readonly controls: FriendsControls;
  readonly friendId: number;
}

export const ConversationsButton = (props: ConversationsButtonProps) => {
  const readText = useFirstRoomTexts();
  const { conversations, openConversation } = props.controls;
  const isOpen = followSource(conversations, ({ openFriendId }) => openFriendId !== undefined);
  const unreadCount = followSource(conversations, (source) => source.unreadCount);
  return (
    <ToolbarButton
      icon={
        <span class={unreadCount() > 0 && styles['calling']}>
          <ArtIcon name="conversations" title="" />
        </span>
      }
      iconAt={[0, 0]}
      title={readText('toolbar.icon.label.messenger')}
      isPressed={isOpen()}
      onPress={() => (isOpen() ? conversations.close() : openConversation(props.friendId))}
    >
      <Show when={unreadCount() > 0}>
        <HiddenText>{unreadCount()} unread messages</HiddenText>
      </Show>
    </ToolbarButton>
  );
};
