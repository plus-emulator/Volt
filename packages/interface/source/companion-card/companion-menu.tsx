import type { Avatar, CompanionPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { MenuClosing } from '../avatar-menu/menu-command.tsx';
import type { RoomControls } from '../room-controls.ts';
import { BotCommandList } from './bot-command-list.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetCommandList } from './pet-command-list.tsx';

interface CompanionMenuProps {
  readonly target: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: RoomControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const CompanionMenu = (props: CompanionMenuProps) => {
  const { companions, selection, view } = props.controls;
  const isPet = () => props.target.kind === 'pet';
  return (
    <MenuClosing value={selection.closeMenu}>
      <AvatarMenu avatar={props.target} followAvatar={view.followAvatar} isPet={isPet()}>
        <Show
          when={isPet()}
          fallback={<BotCommandList bot={props.target} controls={companions} onStart={props.onStart} />}
        >
          <PetCommandList {...props} pet={props.target} />
        </Show>
      </AvatarMenu>
    </MenuClosing>
  );
};
