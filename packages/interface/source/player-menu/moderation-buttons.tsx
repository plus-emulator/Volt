import type { AvatarPermissions } from '@volt/world';
import { For, Match, Show, Switch } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import type { ModerationControls } from '../moderation-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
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
  readonly accountId: number;
  readonly moderation: ModerationControls;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const ModerationButtons = (props: ModerationButtonsProps) => (
  <Switch>
    <Match when={props.submenu === 'mute'}>
      <MuteButtons mutes={MUTES} accountId={props.accountId} moderation={props.moderation} />
    </Match>
    <Match when={props.submenu === 'ban'}>
      <For each={BANS}>
        {({ duration, title }) => (
          <MenuCommand onPress={() => props.moderation.ban(props.accountId, duration)}>{title}</MenuCommand>
        )}
      </For>
    </Match>
    <Match when={true}>
      <Show when={props.permissions.canKick}>
        <MenuCommand onPress={() => props.moderation.kick(props.accountId)}>Kick</MenuCommand>
      </Show>
      <Show when={props.permissions.canMute}>
        <SubmenuButton title="Mute" onPress={() => props.onOpenSubmenu('mute')} />
      </Show>
      <Show when={props.permissions.canBan}>
        <SubmenuButton title="Ban" onPress={() => props.onOpenSubmenu('ban')} />
      </Show>
      <Show when={props.permissions.canGiveRights}>
        <PushButton onPress={() => props.moderation.giveRights(props.accountId)}>Give rights</PushButton>
      </Show>
      <Show when={props.permissions.canRemoveRights}>
        <PushButton onPress={() => props.moderation.removeRights(props.accountId)}>Remove rights</PushButton>
      </Show>
    </Match>
  </Switch>
);
