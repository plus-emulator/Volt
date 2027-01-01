import type { Avatar, AvatarPermissions } from '@volt/world';
import { For, Match, Show, Switch } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { ModerationCommands, SubmenuButton } from '../avatar-menu/menu-group.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { GroupInviteButton } from './group-invite-button.tsx';
import { MuteButtons } from './mute-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

const MUTES = [
  { minutes: 2, titleKey: 'infostand.button.mute_2min' },
  { minutes: 5, titleKey: 'infostand.button.mute_5min' },
  { minutes: 10, titleKey: 'infostand.button.mute_10min' },
] as const;
const BANS = [
  { duration: 'hour', titleKey: 'infostand.button.ban_hour' },
  { duration: 'day', titleKey: 'infostand.button.ban_day' },
  { duration: 'forever', titleKey: 'infostand.button.perm_ban' },
] as const;

interface ModerationButtonsProps {
  readonly submenu: PlayerSubmenu | undefined;
  readonly target: Avatar;
  readonly controls: Pick<HotelControls, 'groups' | 'moderation' | 'room'>;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

const PowerButtons = (props: ModerationButtonsProps) => {
  const { moderation } = props.controls;
  const readText = useWindowTexts();
  const accountId = () => props.target.accountId;
  return (
    <>
      <Show when={props.permissions.canKick}>
        <MenuCommand onPress={() => moderation.kick(accountId())}>{readText('infostand.button.kick')}</MenuCommand>
      </Show>
      <Show when={props.permissions.canMute}>
        <SubmenuButton onPress={() => props.onOpenSubmenu('mute')}>{readText('infostand.button.mute')}</SubmenuButton>
      </Show>
      <Show when={props.permissions.canBan}>
        <SubmenuButton onPress={() => props.onOpenSubmenu('ban')}>{readText('infostand.button.ban')}</SubmenuButton>
      </Show>
      <Show when={props.permissions.canGiveRights}>
        <MenuCommand onPress={() => moderation.giveRights(accountId())}>
          {readText('infostand.button.giverights')}
        </MenuCommand>
      </Show>
      <Show when={props.permissions.canRemoveRights}>
        <MenuCommand onPress={() => moderation.removeRights(accountId())}>
          {readText('infostand.button.removerights')}
        </MenuCommand>
      </Show>
    </>
  );
};

export const ModerationButtons = (props: ModerationButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.submenu === 'moderation'}>
        <GroupInviteButton controls={props.controls} target={props.target} />
      </Show>
      <ModerationCommands>
        <Switch fallback={<PowerButtons {...props} />}>
          <Match when={props.submenu === 'mute'}>
            <MuteButtons mutes={MUTES} accountId={props.target.accountId} moderation={props.controls.moderation} />
          </Match>
          <Match when={props.submenu === 'ban'}>
            <For each={BANS}>
              {({ duration, titleKey }) => (
                <MenuCommand onPress={() => props.controls.moderation.ban(props.target.accountId, duration)}>
                  {readText(titleKey)}
                </MenuCommand>
              )}
            </For>
          </Match>
        </Switch>
      </ModerationCommands>
    </>
  );
};
