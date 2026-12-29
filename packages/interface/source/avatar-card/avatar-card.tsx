import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { AvatarSummary } from './avatar-summary.tsx';
import { PlayerCommands } from './player-commands.tsx';

interface AvatarCardProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onClose: () => void;
}

export const AvatarCard = (props: AvatarCardProps) => {
  const isOwnAvatar = () => props.target.accountId === props.people.player.details?.id;
  return (
    <SelectionCard
      label="Selected avatar"
      summary={
        <AvatarSummary
          avatar={props.target}
          badges={props.people.badges}
          groups={props.people.groups}
          isOwnAvatar={isOwnAvatar()}
          loadFigureImage={props.loadFigureImage}
          onChangeMotto={props.people.avatar.changeMotto}
        />
      }
      onClose={props.onClose}
    >
      <PushButton onPress={() => props.people.profile.open(props.target.accountId)}>Profile</PushButton>
      <Show when={!isOwnAvatar()}>
        <PlayerCommands people={props.people} target={props.target} />
      </Show>
      <TargetButtons buttons={props.people.contributions.buttons.avatar} target={props.target} />
    </SelectionCard>
  );
};
