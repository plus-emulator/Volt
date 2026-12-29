import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import type { PetCare } from '../companion-controls.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { RelationshipList } from '../relationship-list/relationship-list.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { AvatarSummary } from './avatar-summary.tsx';
import { DismountButton } from './dismount-button.tsx';
import { PlayerCommands } from './player-commands.tsx';

interface AvatarCardProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly care: PetCare;
  readonly view: RoomView;
  readonly onClose: () => void;
}

export const AvatarCard = (props: AvatarCardProps) => {
  const isOwnAvatar = () => props.target.accountId === props.people.player.details?.id;
  return (
    <SelectionCard
      label="Selected avatar"
      summary={
        <>
          <AvatarSummary
            avatar={props.target}
            badges={props.people.badges}
            groups={props.people.groups}
            isOwnAvatar={isOwnAvatar()}
            loadFigureImage={props.view.loadFigureImage}
            onChangeMotto={props.people.avatar.changeMotto}
          />
          <RelationshipList
            accountId={props.target.accountId}
            controls={props.people.profile}
            loadPortrait={props.view.loadPortrait}
          />
        </>
      }
      onClose={props.onClose}
    >
      <PushButton onPress={() => props.people.profile.open(props.target.accountId)}>Profile</PushButton>
      <Show when={!isOwnAvatar()} fallback={<DismountButton people={props.people} care={props.care} />}>
        <PlayerCommands people={props.people} target={props.target} />
      </Show>
      <TargetButtons buttons={props.people.contributions.buttons.avatar} target={props.target} />
    </SelectionCard>
  );
};
