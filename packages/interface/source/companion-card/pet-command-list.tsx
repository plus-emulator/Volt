import { type Avatar, findPetSpecies, type PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { HorseCommands } from './horse-commands.tsx';
import { PlantCommands } from './plant-commands.tsx';
import { ScratchButton } from './scratch-button.tsx';

export type PetTask = 'training' | 'treatment' | 'breeding';

interface PetCommandListProps {
  readonly pet: Avatar;
  readonly condition: PetCondition | undefined;
  readonly controls: RoomControls;
  readonly isOwn: boolean;
  readonly onStart: (task: PetTask) => void;
}

export const PetCommandList = (props: PetCommandListProps) => {
  const { companions, player } = props.controls;
  const { care, scratch } = companions.commands;
  const species = () => findPetSpecies(props.pet);
  return (
    <>
      <Show when={species() === 'horse' && props.condition}>
        {(condition) => (
          <HorseCommands horse={props.pet} condition={condition()} controls={props.controls} isOwn={props.isOwn} />
        )}
      </Show>
      <Show when={props.condition?.plant}>
        {(plant) => (
          <PlantCommands
            petId={props.pet.accountId}
            plant={plant()}
            care={care}
            isOwn={props.isOwn}
            onBreed={() => props.onStart('breeding')}
          />
        )}
      </Show>
      <Show when={species() !== 'plant'}>
        <ScratchButton petId={props.pet.accountId} player={player} onScratch={scratch} />
      </Show>
      <Show when={props.isOwn && species() !== 'other'}>
        <PushButton onPress={() => props.onStart('treatment')}>
          {species() === 'horse' ? 'Style' : 'Potions'}
        </PushButton>
      </Show>
      <Show when={props.isOwn && species() !== 'plant'}>
        <PushButton onPress={() => props.onStart('training')}>Train</PushButton>
      </Show>
    </>
  );
};
