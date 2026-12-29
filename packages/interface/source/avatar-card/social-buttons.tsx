import { type Avatar, findPlayerAvatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface SocialButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly canTrade: boolean;
  readonly onWhisper: (playerName: string) => void;
}

const FriendButton = (props: Pick<SocialButtonsProps, 'people' | 'target'>) => {
  const [hasAsked, setAsked] = createSignal(false);
  const isFriend = followSource(props.people.friends.friends, ({ friendsById }) =>
    friendsById.has(props.target.accountId),
  );
  const ask = (): void => {
    setAsked(true);
    props.people.friends.requestFriendship(props.target.name);
  };
  return (
    <Show when={!isFriend()}>
      <PushButton isDisabled={hasAsked()} onPress={ask}>
        {hasAsked() ? 'Request sent' : 'Add friend'}
      </PushButton>
    </Show>
  );
};

const IgnoreButton = (props: Pick<SocialButtonsProps, 'people' | 'target'>) => {
  const isIgnored = followSource(props.people.player, ({ ignoredIds }) => ignoredIds.has(props.target.accountId));
  const toggle = (): void => {
    const { ignore, stopIgnoring } = props.people.moderation;
    (isIgnored() ? stopIgnoring : ignore)(props.target.accountId);
  };
  return <PushButton onPress={toggle}>{isIgnored() ? 'Stop ignoring' : 'Ignore'}</PushButton>;
};

export const SocialButtons = (props: SocialButtonsProps) => {
  const respectsLeft = followSource(props.people.player, ({ details }) => details?.respectsLeft ?? 0);
  const isCarrying = followSource(props.people.room, ({ avatars }) => {
    const { carriedItemId = 0 } = findPlayerAvatar(avatars, props.people.player.details?.id ?? 0) ?? {};
    return carriedItemId > 0;
  });
  return (
    <>
      <PushButton onPress={() => props.onWhisper(props.target.name)}>Whisper</PushButton>
      <Show when={props.canTrade}>
        <PushButton onPress={() => props.people.trade.commands.start(props.target.roomIndex)}>Trade</PushButton>
      </Show>
      <FriendButton people={props.people} target={props.target} />
      <PushButton isDisabled={respectsLeft() === 0} onPress={() => props.people.avatar.respect(props.target.accountId)}>
        Respect ({respectsLeft()})
      </PushButton>
      <Show when={isCarrying()}>
        <PushButton onPress={() => props.people.avatar.giveCarriedItem(props.target.accountId)}>Give item</PushButton>
      </Show>
      <IgnoreButton people={props.people} target={props.target} />
    </>
  );
};
