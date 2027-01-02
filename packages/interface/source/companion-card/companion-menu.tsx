import { type Avatar, type CompanionPermissions, hasGuideChoices } from '@volt/world';
import { Show } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { MenuClosing } from '../menu-frame/menu-command.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import type { WindowTexts } from '../window-text-provider.tsx';
import { BotCommandList } from './bot-command-list.tsx';
import type { CompanionTask } from './companion-task.ts';
import { GuideCommandList } from './guide-command-list.tsx';
import { PetCommandList } from './pet-command-list.tsx';

interface CompanionMenuProps {
  readonly target: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: Pick<
    HotelControls,
    | 'building'
    | 'companions'
    | 'contents'
    | 'contributions'
    | 'links'
    | 'newcomer'
    | 'player'
    | 'room'
    | 'selection'
    | 'view'
  >;
  readonly texts: () => WindowTexts;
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
        <Show when={hasGuideChoices(props.target.botMenu)}>
          <GuideCommandList bot={props.target} texts={props.texts()} controls={props.controls} />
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
