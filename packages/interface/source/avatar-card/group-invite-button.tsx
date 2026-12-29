import { type Avatar, canInviteToRoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface GroupInviteButtonProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
}

export const GroupInviteButton = (props: GroupInviteButtonProps) => {
  const canInvite = followSource(props.people.room, (room) => canInviteToRoomGroup(room, props.target));
  return (
    <Show when={canInvite()}>
      <PushButton onPress={() => props.people.groups.members.inviteAvatar(props.target.accountId)}>
        Invite to group
      </PushButton>
    </Show>
  );
};
