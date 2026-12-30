import { type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface FriendButtonProps {
  readonly accountId: number;
  readonly playerName: string;
  readonly title?: SolidElement;
  readonly isAlreadyAsked?: boolean;
  readonly controls: FriendsControls;
}

export const FriendButton = (props: FriendButtonProps) => {
  const isFriend = followSource(props.controls.friends, ({ friendsById }) => friendsById.has(props.accountId));
  const askedNames = followSource(props.controls.friends, (friends) => friends.askedNames);
  const isAsked = () => props.isAlreadyAsked || askedNames().has(props.playerName);
  return (
    <Show when={!isFriend()}>
      <PushButton isDisabled={isAsked()} onPress={() => props.controls.requestFriendship(props.playerName)}>
        {isAsked() ? 'Friend request sent' : (props.title ?? 'Add as a friend')}
      </PushButton>
    </Show>
  );
};
