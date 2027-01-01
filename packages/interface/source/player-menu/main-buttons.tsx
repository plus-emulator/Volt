import { type Avatar, type AvatarPermissions, canInviteToRoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { SocialButtons } from './social-buttons.tsx';
import { openStaffWindow } from '../staff-panel/open-staff-window.ts';

interface PlayerMainButtonsProps {
  readonly controls: HotelControls;
  readonly target: Avatar;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const PlayerMainButtons = (props: PlayerMainButtonsProps) => {
  const { avatar, contributions, player, profile, room, staff } = props.controls;
  const readText = useWindowTexts();
  const accountId = () => props.target.accountId;
  const isAmbassador = followSource(player, ({ permissions }) => permissions.has('ambassador'));
  const isStaff = followSource(player, ({ permissions }) => permissions.has('moderation.tool'));
  const canInvite = followSource(room, (source) => canInviteToRoomGroup(source, props.target));
  const isCarrying = followCarriedItem(props.controls);
  const canModerate = () => {
    const { canTrade: _canTrade, ...powers } = props.permissions;
    return canInvite() || Object.values(powers).includes(true);
  };
  return (
    <>
      <Show when={props.target.isBlocked} fallback={<SocialButtons {...props} />}>
        <MenuCommand onPress={() => profile.commands.open(accountId())}>
          {readText('infostand.button.open_profile')}
        </MenuCommand>
      </Show>
      <Show when={canModerate()}>
        <SubmenuButton onPress={() => props.onOpenSubmenu('moderation')}>
          {readText('infostand.link.moderate')}
        </SubmenuButton>
      </Show>
      <Show when={isCarrying()}>
        <MenuCommand onPress={() => avatar.giveCarriedItem(accountId())}>
          {readText('avatar.widget.pass_hand_item')}
        </MenuCommand>
      </Show>
      <Show when={isAmbassador()}>
        <SubmenuButton onPress={() => props.onOpenSubmenu('ambassador')}>
          {readText('infostand.link.ambassador')}
        </SubmenuButton>
      </Show>
      <Show when={isStaff()}>
        <MenuCommand onPress={() => openStaffWindow(staff, 'player', accountId())}>User info</MenuCommand>
      </Show>
      <TargetButtons buttons={contributions.buttons.avatar} target={props.target} />
    </>
  );
};
