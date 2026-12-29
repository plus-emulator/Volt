import type { Friends } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';

interface BlockButtonProps {
  readonly accountId: number;
  readonly controls: SafetyControls;
  readonly friends: Friends;
}

export const BlockButton = (props: BlockButtonProps) => {
  const isBlocked = followSource(props.controls.blockList, ({ blockedIds }) => blockedIds.has(props.accountId));
  const isFriend = followSource(props.friends, ({ friendsById }) => friendsById.has(props.accountId));
  const title = () => {
    if (isBlocked()) return 'Unblock';
    return isFriend() ? 'Block and unfriend' : 'Block';
  };
  const toggle = (): void =>
    (isBlocked() ? props.controls.commands.unblock : props.controls.commands.block)(props.accountId);
  return <PushButton onPress={toggle}>{title()}</PushButton>;
};
