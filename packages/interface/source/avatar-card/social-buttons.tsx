import { type Avatar, findPlayerAvatar } from '@volt/world';
import { Show } from 'solid-js';
import { BlockButton } from '../block-button/block-button.tsx';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupInviteButton } from './group-invite-button.tsx';

const SCRATCHING_HAND = 999_999_999;

interface SocialButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly canTrade: boolean;
}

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
    return carriedItemId > 0 && carriedItemId !== SCRATCHING_HAND;
  });
  const report = (): void => {
    const { accountId, name } = props.target;
    const { roomId } = props.people.room.visit;
    props.people.safety.reports.start({ kind: 'player', accountId, name, roomId, speechId: undefined });
  };
  return (
    <>
      <PushButton onPress={() => props.people.chatField.write(`:whisper ${props.target.name} `)}>Whisper</PushButton>
      <Show when={props.canTrade}>
        <PushButton onPress={() => props.people.trade.commands.start(props.target.roomIndex)}>Trade</PushButton>
      </Show>
      <FriendButton accountId={props.target.accountId} playerName={props.target.name} controls={props.people.friends} />
      <PushButton isDisabled={respectsLeft() === 0} onPress={() => props.people.avatar.respect(props.target.accountId)}>
        Respect ({respectsLeft()})
      </PushButton>
      <Show when={isCarrying()}>
        <PushButton onPress={() => props.people.avatar.giveCarriedItem(props.target.accountId)}>Give item</PushButton>
      </Show>
      <GroupInviteButton people={props.people} target={props.target} />
      <IgnoreButton people={props.people} target={props.target} />
      <BlockButton
        accountId={props.target.accountId}
        controls={props.people.safety}
        friends={props.people.friends.friends}
      />
      <PushButton onPress={report}>Report</PushButton>
    </>
  );
};
