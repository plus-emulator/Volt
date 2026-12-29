import { type Avatar, canInviteToRoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

interface GroupInviteButtonProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
}

export const GroupInviteButton = (props: GroupInviteButtonProps) => {
  const canInvite = followSource(props.people.room, (room) => canInviteToRoomGroup(room, props.target));
  return (
    <Show when={canInvite()}>
      <MenuCommand onPress={() => props.people.groups.members.inviteAvatar(props.target.accountId)}>
        Invite to group
      </MenuCommand>
    </Show>
  );
};
