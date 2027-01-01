import { type Avatar, canInviteToRoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupInviteButtonProps {
  readonly controls: Pick<HotelControls, 'groups' | 'room'>;
  readonly target: Avatar;
}

export const GroupInviteButton = (props: GroupInviteButtonProps) => {
  const readText = useWindowTexts();
  const canInvite = followSource(props.controls.room, (room) => canInviteToRoomGroup(room, props.target));
  return (
    <Show when={canInvite()}>
      <MenuCommand onPress={() => props.controls.groups.members.inviteAvatar(props.target.accountId)}>
        {readText('infostand.button.invite_to_group')}
      </MenuCommand>
    </Show>
  );
};
