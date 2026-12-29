import type { GroupDetails, GroupMember, GroupRole } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface MemberButtonsProps {
  readonly member: GroupMember;
  readonly ownRole: GroupRole;
  readonly details: GroupDetails;
  readonly controls: GroupControls;
}

export const MemberButtons = (props: MemberButtonsProps) => {
  const { members } = props.controls;
  const isOwner = () => props.ownRole === 'owner';
  const act = (command: (groupId: number, accountId: number) => void): void =>
    command(props.details.id, props.member.accountId);
  return (
    <Switch>
      <Match when={props.member.role === 'requested'}>
        <PushButton onPress={() => act(members.accept)}>Accept</PushButton>
        <PushButton onPress={() => act(members.decline)}>Decline</PushButton>
      </Match>
      <Match when={props.member.role === 'invited'}>
        <PushButton onPress={() => members.cancelInvitation(props.details.id, props.member.invitationId)}>
          Take back
        </PushButton>
      </Match>
      <Match when={props.member.role === 'member' && (isOwner() || props.ownRole === 'administrator')}>
        <Show when={isOwner()}>
          <PushButton onPress={() => act(members.promote)}>Make administrator</PushButton>
        </Show>
        <PushButton onPress={() => act(members.askRemoval)}>Remove</PushButton>
      </Match>
      <Match when={props.member.role === 'administrator' && isOwner()}>
        <PushButton onPress={() => act(members.demote)}>Make member</PushButton>
        <PushButton onPress={() => act(members.askRemoval)}>Remove</PushButton>
      </Match>
    </Switch>
  );
};
