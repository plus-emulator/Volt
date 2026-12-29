import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { AvatarSummary } from './avatar-summary.tsx';
import { PlayerCommands } from './player-commands.tsx';

interface AvatarCardProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onWhisper: (playerName: string) => void;
  readonly onClose: () => void;
}

export const AvatarCard = (props: AvatarCardProps) => {
  const isPlayer = () => props.target.kind === 'player';
  const isOwnAvatar = () => isPlayer() && props.target.accountId === props.people.player.details?.id;
  return (
    <SelectionCard
      label="Selected avatar"
      summary={
        <AvatarSummary
          avatar={props.target}
          badges={props.people.badges}
          isOwnAvatar={isOwnAvatar()}
          loadFigureImage={props.loadFigureImage}
          onChangeMotto={props.people.avatar.changeMotto}
        />
      }
      onClose={props.onClose}
    >
      <Show when={isPlayer()}>
        <PushButton onPress={() => props.people.profile.open(props.target.accountId)}>Profile</PushButton>
      </Show>
      <Show when={isPlayer() && !isOwnAvatar()}>
        <PlayerCommands people={props.people} target={props.target} onWhisper={props.onWhisper} />
      </Show>
    </SelectionCard>
  );
};
