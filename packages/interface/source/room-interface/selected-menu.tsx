import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import { MenuClosing } from '../avatar-menu/menu-command.tsx';
import { OwnAvatarMenu } from '../own-avatar-menu/own-avatar-menu.tsx';
import { PlayerMenu } from '../player-menu/player-menu.tsx';
import type { RoomControls } from '../room-controls.ts';

interface SelectedMenuProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
  readonly isOwnAvatar: boolean;
  readonly isBlocked: boolean;
  readonly onChangeName: () => void;
  readonly onClose: () => void;
}

export const SelectedMenu = (props: SelectedMenuProps) => {
  const { building, companions, selection, view } = props.controls;
  return (
    <MenuClosing value={props.onClose}>
      <Show
        when={props.isOwnAvatar}
        fallback={
          <PlayerMenu
            target={props.target}
            isBlocked={props.isBlocked}
            people={props.controls}
            followAvatar={view.followAvatar}
          />
        }
      >
        <OwnAvatarMenu
          target={props.target}
          people={props.controls}
          building={building}
          selection={selection}
          care={companions.commands.care}
          followAvatar={view.followAvatar}
          onChangeName={props.onChangeName}
        />
      </Show>
    </MenuClosing>
  );
};
