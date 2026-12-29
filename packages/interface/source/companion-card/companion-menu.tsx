import { type Avatar, type CompanionPermissions, type CompanionReference } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { BotCommandList } from './bot-command-list.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetCommandList } from './pet-command-list.tsx';

interface CompanionMenuProps {
  readonly target: Avatar;
  readonly kind: CompanionReference['kind'];
  readonly permissions: CompanionPermissions;
  readonly controls: RoomControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const CompanionMenu = (props: CompanionMenuProps) => {
  const { companions, view } = props.controls;
  const pickUp = (): void => companions.commands.pickUp({ kind: props.kind, id: props.target.accountId });
  return (
    <AvatarMenu avatar={props.target} followAvatar={view.followAvatar}>
      <Switch>
        <Match when={props.kind === 'pet'}>
          <PetCommandList
            pet={props.target}
            controls={props.controls}
            isOwn={props.permissions.canChange}
            onStart={props.onStart}
          />
        </Match>
        <Match when={props.permissions.canChange}>
          <BotCommandList bot={props.target} controls={companions} onStart={props.onStart} />
        </Match>
      </Switch>
      <Show when={props.permissions.canMove}>
        <PushButton onPress={() => companions.move(props.target)}>Move</PushButton>
        <PushButton onPress={() => companions.turn(props.target)}>Rotate</PushButton>
      </Show>
      <Show when={props.permissions.canPickUp}>
        <PushButton onPress={pickUp}>Pick up</PushButton>
      </Show>
    </AvatarMenu>
  );
};
