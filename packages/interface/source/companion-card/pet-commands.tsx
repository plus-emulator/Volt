import type { Avatar } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { PetTraining } from './pet-training.tsx';

interface PetCommandsProps {
  readonly pet: Avatar;
  readonly controls: RoomControls;
  readonly canTrain: boolean;
  readonly children: SolidElement;
}

export const PetCommands = (props: PetCommandsProps) => {
  const { avatar, companions, player } = props.controls;
  const [isTraining, setTraining] = createSignal(false);
  const scratchesLeft = followSource(player, ({ details }) => details?.scratchesLeft ?? 0);
  return (
    <Show
      when={isTraining()}
      fallback={
        <>
          <PushButton
            isDisabled={scratchesLeft() === 0}
            onPress={() => companions.commands.scratch(props.pet.accountId)}
          >
            Scratch ({scratchesLeft()})
          </PushButton>
          <Show when={props.canTrain}>
            <PushButton onPress={() => setTraining(true)}>Train</PushButton>
          </Show>
          {props.children}
        </>
      }
    >
      <PetTraining
        petId={props.pet.accountId}
        controls={companions}
        onAsk={(trick) => avatar.speak(`${props.pet.name} ${trick}`, 'talk')}
      />
      <PushButton onPress={() => setTraining(false)}>Back</PushButton>
    </Show>
  );
};
