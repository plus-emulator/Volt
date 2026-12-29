import { type Avatar, type AvatarPermissions, canInviteToRoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { SocialButtons } from './social-buttons.tsx';

interface MainButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const MainButtons = (props: MainButtonsProps) => {
  const { avatar, contributions, player, profile, room, safety, staff } = props.people;
  const accountId = () => props.target.accountId;
  const isBlocked = followSource(safety.blockList, ({ blockedIds }) => blockedIds.has(accountId()));
  const isAmbassador = followSource(player, ({ permissions }) => permissions.has('ambassador'));
  const isStaff = followSource(player, ({ permissions }) => permissions.has('moderation.tool'));
  const canInvite = followSource(room, (source) => canInviteToRoomGroup(source, props.target));
  const isCarrying = followCarriedItem(props.people);
  const canModerate = () => {
    const { canTrade: _canTrade, ...powers } = props.permissions;
    return canInvite() || Object.values(powers).includes(true);
  };
  return (
    <>
      <TargetButtons buttons={contributions.buttons.avatar} target={props.target} />
      <Show when={isBlocked()} fallback={<SocialButtons {...props} />}>
        <MenuCommand onPress={() => profile.open(accountId())}>Open profile</MenuCommand>
      </Show>
      <Show when={isStaff()}>
        <MenuCommand onPress={() => staff.commands.inspectPlayer(accountId())}>Inspect</MenuCommand>
      </Show>
      <Show when={canModerate()}>
        <SubmenuButton title="Moderate" onPress={() => props.onOpenSubmenu('moderation')} />
      </Show>
      <Show when={isAmbassador()}>
        <SubmenuButton title="Ambassador" onPress={() => props.onOpenSubmenu('ambassador')} />
      </Show>
      <Show when={isCarrying()}>
        <MenuCommand onPress={() => avatar.giveCarriedItem(accountId())}>Give hand item</MenuCommand>
      </Show>
    </>
  );
};
