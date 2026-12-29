import type { Avatar, AvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { GroupInviteButton } from './group-invite-button.tsx';
import { OfficialButtons } from './official-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { RestraintButtons } from './restraint-buttons.tsx';

interface SocialButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly permissions: AvatarPermissions;
  readonly onOpenSubmenu: (submenu: PlayerSubmenu) => void;
}

export const SocialButtons = (props: SocialButtonsProps) => {
  const { avatar, chatField, contributions, friends, player, trade } = props.people;
  const accountId = () => props.target.accountId;
  const respectsLeft = followSource(player, ({ details }) => details?.respectsLeft ?? 0);
  const isFriend = followSource(friends.friends, ({ friendsById }) => friendsById.has(accountId()));
  const isCarrying = followCarriedItem(props.people);
  const canModerate = () => {
    const { canTrade: _canTrade, ...powers } = props.permissions;
    return Object.values(powers).includes(true);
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
        <PushButton onPress={() => trade.commands.start(props.target.roomIndex)}>Trade</PushButton>
      </Show>
      <PushButton onPress={() => chatField.write(`:whisper ${props.target.name} `)}>Whisper</PushButton>
      <PushButton isDisabled={respectsLeft() === 0} onPress={() => avatar.respect(accountId())}>
        Give respect ({respectsLeft()})
      </PushButton>
      <Show when={isCarrying()}>
        <PushButton onPress={() => avatar.giveCarriedItem(accountId())}>Give hand item</PushButton>
      </Show>
      <Show when={isFriend()}>
        <SubmenuButton title="Relationship" onPress={() => props.onOpenSubmenu('relationship')} />
      </Show>
      <GroupInviteButton people={props.people} target={props.target} />
      <TargetButtons buttons={contributions.buttons.avatar} target={props.target} />
      <RestraintButtons people={props.people} target={props.target} />
      <Show when={canModerate()}>
        <SubmenuButton title="Moderate" onPress={() => props.onOpenSubmenu('moderation')} />
      </Show>
      <OfficialButtons people={props.people} accountId={accountId()} />
    </>
  );
};
