import { type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FriendButtonProps {
  readonly accountId: number;
  readonly playerName: string;
  readonly title: SolidElement;
  readonly controls: FriendsControls;
}

export const FriendButton = (props: FriendButtonProps) => {
  const readText = useWindowTexts();
  const isFriend = followSource(props.controls.friends, ({ friendsById }) => friendsById.has(props.accountId));
  const askedNames = followSource(props.controls.friends, (friends) => friends.askedNames);
  const isAsked = () => askedNames().has(props.playerName);
  return (
    <Show when={!isFriend()}>
      <PushButton isDisabled={isAsked()} onPress={() => props.controls.commands.requestFriendship(props.playerName)}>
        {isAsked() ? readText('extendedprofile.friendrequestsent') : props.title}
      </PushButton>
    </Show>
  );
};
