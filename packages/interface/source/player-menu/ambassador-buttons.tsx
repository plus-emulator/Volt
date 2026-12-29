import type { AvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { MuteButtons } from './mute-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

const MUTES = [
  { minutes: 2, title: 'Mute for 2 min' },
  { minutes: 10, title: 'Mute for 10 min' },
  { minutes: 60, title: 'Mute for 60 min' },
  { minutes: 1080, title: 'Mute for 18 hours' },
];

interface AmbassadorButtonsProps {
  readonly submenu: PlayerSubmenu | undefined;
  readonly accountId: number;
  readonly permissions: AvatarPermissions;
  readonly people: Pick<PeopleControls, 'moderation' | 'safety'>;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const AmbassadorButtons = (props: AmbassadorButtonsProps) => {
  const { moderation, safety } = props.people;
  return (
    <Show
      when={props.submenu === 'ambassador'}
      fallback={<MuteButtons mutes={MUTES} accountId={props.accountId} moderation={moderation} />}
    >
      <MenuCommand onPress={() => safety.commands.warnAsAmbassador(props.accountId)}>Alert</MenuCommand>
      <Show when={props.permissions.canKick}>
        <MenuCommand onPress={() => moderation.kick(props.accountId)}>Kick</MenuCommand>
      </Show>
      <Show when={props.permissions.canMute}>
        <SubmenuButton title="Mute" onPress={() => props.onOpenSubmenu('ambassador-mute')} />
      </Show>
    </Show>
  );
};
