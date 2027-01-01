import type { Avatar, AvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../menu-frame/menu-command.tsx';
import { ModerationCommands, SubmenuButton } from '../menu-frame/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { RefillButton } from './refill-button.tsx';
import { RespectButton } from './respect-button.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';

interface SocialButtonsProps {
  readonly controls: Pick<
    HotelControls,
    'askForRespects' | 'avatar' | 'chatField' | 'friends' | 'moderation' | 'player' | 'room' | 'safety' | 'trade'
  >;
  readonly target: Avatar;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const SocialButtons = (props: SocialButtonsProps) => {
  const { chatField, friends, moderation, player, room, safety, trade } = props.controls;
  const readText = useWindowTexts();
  const accountId = () => props.target.accountId;
  const isFriend = followSource(friends.friends, ({ friendsById }) => friendsById.has(accountId()));
  const isAsked = followSource(friends.friends, ({ askedNames }) => askedNames.has(props.target.name));
  const isIgnored = followSource(player, ({ ignoredIds }) => ignoredIds.has(accountId()));
  const toggleIgnoring = (): void => (isIgnored() ? moderation.stopIgnoring : moderation.ignore)(accountId());
  const report = (): void => {
    const { name } = props.target;
    const { roomId } = room.visit;
    safety.reportWindow.open({ kind: 'player', accountId: accountId(), name, roomId, speechId: undefined });
  };
  return (
    <>
      <Show when={!isFriend() && !isAsked()}>
        <MenuCommand onPress={() => friends.commands.requestFriendship(props.target.name)}>
          {readText('infostand.button.friend')}
        </MenuCommand>
      </Show>
      <Show when={props.permissions.canTrade}>
        <MenuCommand onPress={() => trade.commands.start(props.target.roomIndex)}>
          {readText('infostand.button.trade')}
        </MenuCommand>
      </Show>
      <MenuCommand onPress={() => chatField.write(`:whisper ${props.target.name} `)}>
        {readText('infostand.button.whisper')}
      </MenuCommand>
      <RespectButton controls={props.controls} accountId={accountId()} />
      <RefillButton controls={props.controls} />
      <Show when={isFriend()}>
        <SubmenuButton onPress={() => props.onOpenSubmenu('relationship')}>
          {readText('infostand.link.relationship')}
        </SubmenuButton>
      </Show>
      <ModerationCommands>
        <MenuCommand onPress={toggleIgnoring}>
          {readText(isIgnored() ? 'infostand.button.unignore' : 'infostand.button.ignore')}
        </MenuCommand>
        <MenuCommand onPress={report}>{readText('infostand.button.report')}</MenuCommand>
      </ModerationCommands>
    </>
  );
};
