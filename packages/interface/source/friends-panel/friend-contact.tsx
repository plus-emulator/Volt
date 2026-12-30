import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';

interface FriendContactProps {
  readonly friend: Friend;
  readonly controls: FriendsControls;
}

const FollowButton = (props: FriendContactProps) => (
  <ArtButton
    icon={isPhone() ? 'follow' : 'friend-follow-friend'}
    title="→"
    label={`Follow ${props.friend.name}`}
    onPress={() => props.controls.follow(props.friend.id)}
  />
);

const ChatButton = (props: FriendContactProps) => (
  <ArtButton
    icon={isPhone() ? 'conversations' : 'friend-start-chat'}
    title="✉"
    label={`Send ${props.friend.name} a message`}
    onPress={() => props.controls.openConversation(props.friend.id)}
  />
);

export const FriendContact = (props: FriendContactProps) => (
  <Show
    when={isPhone()}
    fallback={
      <>
        <FollowButton {...props} />
        <ChatButton {...props} />
      </>
    }
  >
    <ChatButton {...props} />
    <FollowButton {...props} />
  </Show>
);
