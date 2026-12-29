import type { AvatarPermissions } from '@volt/world';
import { For, Match, Show, Switch } from 'solid-js';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

const MUTES = [
  { minutes: 2, title: 'Mute for 2 min' },
  { minutes: 5, title: 'Mute for 5 min' },
  { minutes: 10, title: 'Mute for 10 min' },
];
const AMBASSADOR_MUTES = [...MUTES, { minutes: 1080, title: 'Mute for 18 hours' }];
const BANS = [
  { duration: 'hour', title: 'Ban for an hour' },
  { duration: 'day', title: 'Ban for a day' },
  { duration: 'forever', title: 'Ban permanently' },
] as const;

interface ModerationButtonsProps {
  readonly submenu: PlayerSubmenu | undefined;
  readonly accountId: number;
  readonly people: Pick<PeopleControls, 'moderation' | 'player'>;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const ModerationButtons = (props: ModerationButtonsProps) => {
  const { moderation, player } = props.people;
  const mutes = followSource(player, ({ permissions }) => (permissions.has('ambassador') ? AMBASSADOR_MUTES : MUTES));
  return (
    <Switch>
      <Match when={props.submenu === 'mute'}>
        <For each={mutes()}>
          {({ minutes, title }) => (
            <PushButton onPress={() => moderation.mute(props.accountId, minutes)}>{title}</PushButton>
          )}
        </For>
      </Match>
      <Match when={props.submenu === 'ban'}>
        <For each={BANS}>
          {({ duration, title }) => (
            <PushButton onPress={() => moderation.ban(props.accountId, duration)}>{title}</PushButton>
          )}
        </For>
      </Match>
      <Match when={true}>
        <Show when={props.permissions.canKick}>
          <PushButton onPress={() => moderation.kick(props.accountId)}>Kick</PushButton>
        </Show>
        <Show when={props.permissions.canMute}>
          <SubmenuButton title="Mute" onPress={() => props.onOpenSubmenu('mute')} />
        </Show>
        <Show when={props.permissions.canBan}>
          <SubmenuButton title="Ban" onPress={() => props.onOpenSubmenu('ban')} />
        </Show>
        <Show when={props.permissions.canGiveRights}>
          <PushButton onPress={() => moderation.giveRights(props.accountId)}>Give rights</PushButton>
        </Show>
        <Show when={props.permissions.canRemoveRights}>
          <PushButton onPress={() => moderation.removeRights(props.accountId)}>Remove rights</PushButton>
        </Show>
      </Match>
    </Switch>
  );
};
