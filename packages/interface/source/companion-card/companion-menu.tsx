import type { Avatar, CompanionPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { MenuClosing } from '../avatar-menu/menu-command.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { BotCommandList } from './bot-command-list.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetCommandList } from './pet-command-list.tsx';

interface CompanionMenuProps {
  readonly target: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: Pick<
    HotelControls,
    'building' | 'companions' | 'contents' | 'contributions' | 'links' | 'player' | 'room' | 'selection' | 'view'
  >;
  readonly onStart: (task: CompanionTask) => void;
}

export const CompanionMenu = (props: CompanionMenuProps) => {
  const { companions, contributions, selection, view } = props.controls;
  const isPet = () => props.target.kind === 'pet';
  return (
    <MenuClosing value={selection.closeMenu}>
      <AvatarMenu avatar={props.target} followAvatar={view.followAvatar} isPet={isPet()}>
        <Show when={isPet()}>
          <PetCommandList {...props} pet={props.target} />
        </Show>
        <Show when={!isPet()}>
          <BotCommandList
            bot={props.target}
            permissions={props.permissions}
            controls={companions}
            onStart={props.onStart}
          />
        </Show>
        <TargetButtons buttons={contributions.buttons.companion} target={props.target} />
      </AvatarMenu>
    </MenuClosing>
  );
};
