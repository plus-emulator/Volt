import type { Avatar, AvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

interface SocialButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const SocialButtons = (props: SocialButtonsProps) => {
  const { avatar, chatField, friends, moderation, player, room, safety, trade } = props.people;
  const accountId = () => props.target.accountId;
  const respectsLeft = followSource(player, ({ details }) => details?.respectsLeft ?? 0);
  const isFriend = followSource(friends.friends, ({ friendsById }) => friendsById.has(accountId()));
  const isIgnored = followSource(player, ({ ignoredIds }) => ignoredIds.has(accountId()));
  const toggleIgnoring = (): void => (isIgnored() ? moderation.stopIgnoring : moderation.ignore)(accountId());
  const report = (): void => {
    const { name } = props.target;
    const { roomId } = room.visit;
    safety.reports.start({ kind: 'player', accountId: accountId(), name, roomId, speechId: undefined });
  };
  return (
    <>
      <FriendButton
        accountId={accountId()}
        playerName={props.target.name}
        title="Ask to be a Friend"
        controls={friends}
      />
      <Show when={props.permissions.canTrade}>
        <MenuCommand onPress={() => trade.commands.start(props.target.roomIndex)}>Trade</MenuCommand>
      </Show>
      <MenuCommand onPress={() => chatField.write(`:whisper ${props.target.name} `)}>Whisper</MenuCommand>
      <Show when={respectsLeft() > 0}>
        <PushButton onPress={() => avatar.respect(accountId())}>Give respect ({respectsLeft()})</PushButton>
      </Show>
      <Show when={isFriend()}>
        <SubmenuButton title="Relationship" onPress={() => props.onOpenSubmenu('relationship')} />
      </Show>
      <MenuCommand onPress={toggleIgnoring}>{isIgnored() ? 'Listen' : 'Ignore'}</MenuCommand>
      <MenuCommand onPress={report}>Report</MenuCommand>
    </>
  );
};
