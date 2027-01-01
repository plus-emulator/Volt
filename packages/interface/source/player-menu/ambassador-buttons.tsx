import type { AvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { ModerationCommands } from '../avatar-menu/menu-group.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { MuteButtons } from './mute-buttons.tsx';

const MUTES = [
  { minutes: 15, titleKey: 'infostand.button.mute_15min' },
  { minutes: 60, titleKey: 'infostand.button.mute_60min' },
  { minutes: 1080, titleKey: 'infostand.button.mute_18hour' },
] as const;

interface AmbassadorButtonsProps {
  readonly accountId: number;
  readonly permissions: AvatarPermissions;
  readonly controls: Pick<HotelControls, 'moderation' | 'safety'>;
}

export const AmbassadorButtons = (props: AmbassadorButtonsProps) => {
  const { moderation, safety } = props.controls;
  const readText = useWindowTexts();
  return (
    <ModerationCommands>
      <MenuCommand onPress={() => safety.commands.warnAsAmbassador(props.accountId)}>
        {readText('infostand.ambassador.alert')}
      </MenuCommand>
      <Show when={props.permissions.canKick}>
        <MenuCommand onPress={() => moderation.kick(props.accountId)}>{readText('infostand.button.kick')}</MenuCommand>
      </Show>
      <Show when={props.permissions.canMute}>
        <MuteButtons mutes={MUTES} accountId={props.accountId} moderation={moderation} />
      </Show>
    </ModerationCommands>
  );
};
