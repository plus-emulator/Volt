import type { Friends } from '@volt/world';
import { Show } from 'solid-js';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';

interface BlockButtonProps {
  readonly accountId: number;
  readonly controls: SafetyControls;
  readonly friends: Friends;
}

const CONSEQUENCE =
  'This player can no longer enter your rooms, send you gifts or friend requests, or start a trade with you. You see this player as a ghost.';

export const BlockButton = (props: BlockButtonProps) => {
  const isBlocked = followSource(props.controls.blockList, ({ blockedIds }) => blockedIds.has(props.accountId));
  const isFriend = followSource(props.friends, ({ friendsById }) => friendsById.has(props.accountId));
  const { block, unblock } = props.controls.commands;
  return (
    <Show when={!isBlocked()} fallback={<PushButton onPress={() => unblock(props.accountId)}>Unblock</PushButton>}>
      <ConfirmedButton
        title={isFriend() ? 'Block and unfriend' : 'Block'}
        question="Block this player?"
        consequence={CONSEQUENCE}
        onConfirm={() => block(props.accountId)}
      />
    </Show>
  );
};
