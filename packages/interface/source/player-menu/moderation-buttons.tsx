import type { Avatar, AvatarPermissions } from '@volt/world';
import { For, Match, Show, Switch } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupInviteButton } from './group-invite-button.tsx';
import { MuteButtons } from './mute-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

const MUTES = [
  { minutes: 2, title: 'Mute for 2 min' },
  { minutes: 5, title: 'Mute for 5 min' },
  { minutes: 10, title: 'Mute for 10 min' },
];
const BANS = [
  { duration: 'hour', title: 'Ban for an hour' },
  { duration: 'day', title: 'Ban for a day' },
  { duration: 'forever', title: 'Ban permanently' },
] as const;

interface ModerationButtonsProps {
  readonly submenu: PlayerSubmenu | undefined;
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const ModerationButtons = (props: ModerationButtonsProps) => (
  <Switch>
    <Match when={props.submenu === 'mute'}>
      <MuteButtons mutes={MUTES} accountId={props.target.accountId} moderation={props.people.moderation} />
    </Match>
    <Match when={props.submenu === 'ban'}>
      <For each={BANS}>
        {({ duration, title }) => (
          <MenuCommand onPress={() => props.people.moderation.ban(props.target.accountId, duration)}>
            {title}
          </MenuCommand>
        )}
      </For>
    </Match>
    <Match when={true}>
      <GroupInviteButton people={props.people} target={props.target} />
      <Show when={props.permissions.canKick}>
        <MenuCommand onPress={() => props.people.moderation.kick(props.target.accountId)}>Kick</MenuCommand>
      </Show>
      <Show when={props.permissions.canMute}>
        <SubmenuButton title="Mute" onPress={() => props.onOpenSubmenu('mute')} />
      </Show>
      <Show when={props.permissions.canBan}>
        <SubmenuButton title="Ban" onPress={() => props.onOpenSubmenu('ban')} />
      </Show>
      <Show when={props.permissions.canGiveRights}>
        <PushButton onPress={() => props.people.moderation.giveRights(props.target.accountId)}>Give rights</PushButton>
      </Show>
      <Show when={props.permissions.canRemoveRights}>
        <PushButton onPress={() => props.people.moderation.removeRights(props.target.accountId)}>
          Remove rights
        </PushButton>
      </Show>
    </Match>
  </Switch>
);
