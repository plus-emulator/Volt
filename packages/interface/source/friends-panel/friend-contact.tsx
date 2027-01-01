import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface FriendContactProps {
  readonly friend: Friend;
  readonly controls: FriendsControls;
}

interface ChatButtonProps {
  readonly friend: Pick<Friend, 'id' | 'name'>;
  readonly controls: FriendsControls;
}

const FollowButton = (props: FriendContactProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.friend.isOnline && props.friend.canFollow}>
      <ArtButton
        icon={isUprightPhone() ? 'follow' : 'friend-follow-friend'}
        title="→"
        label={`${readText('friendlist.tip.follow')}: ${props.friend.name}`}
        tip={readText('friendlist.tip.follow')}
        onPress={() => props.controls.commands.follow(props.friend.id)}
      />
    </Show>
  );
};

export const ChatButton = (props: ChatButtonProps) => {
  const readText = useWindowTexts();
  return (
    <ArtButton
      icon={isUprightPhone() ? 'conversations' : 'friend-start-chat'}
      title="✉"
      label={`${readText('friendlist.tip.im')}: ${props.friend.name}`}
      tip={readText('friendlist.tip.im')}
      onPress={() => props.controls.conversationWindow.open(props.friend.id)}
    />
  );
};

export const FriendContact = (props: FriendContactProps) => (
  <Show
    when={isUprightPhone()}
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
