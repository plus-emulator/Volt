import { type Avatar, findPetSpecies } from '@volt/world';
import { Show } from 'solid-js';
import { followCarriedItem } from '../follow-carried-item.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';
import { followCondition } from './follow-condition.ts';
import { HorseCommands } from './horse-commands.tsx';
import { PlantCommands } from './plant-commands.tsx';
import { ScratchButton } from './scratch-button.tsx';

interface PetCommandListProps {
  readonly pet: Avatar;
  readonly controls: RoomControls;
  readonly isOwn: boolean;
  readonly onStart: (task: CompanionTask) => void;
}

export const PetCommandList = (props: PetCommandListProps) => {
  const { companions, player } = props.controls;
  const { care, scratch } = companions.commands;
  const readText = useWindowTexts();
  const condition = followCondition(companions.companions, () => props.pet.accountId);
  const isCarrying = followCarriedItem(props.controls);
  const species = () => findPetSpecies(props.pet);
  return (
    <>
      <Show when={species() === 'horse' && condition()}>
        {(shown) => (
          <HorseCommands horse={props.pet} condition={shown()} controls={props.controls} isOwn={props.isOwn} />
        )}
      </Show>
      <Show when={condition()?.plant}>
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
      <Show when={isCarrying()}>
        <PushButton onPress={() => care.giveCarriedItem(props.pet.accountId)}>
          {readText('infostand.button.give_handitem_to_pet')}
        </PushButton>
      </Show>
      <Show when={props.isOwn && species() !== 'other'}>
        <PushButton onPress={() => props.onStart('treatment')}>
          {species() === 'horse' ? 'Style' : 'Potions'}
        </PushButton>
      </Show>
      <Show when={props.isOwn && species() !== 'plant'}>
        <PushButton onPress={() => props.onStart('training')}>{readText('infostand.button.train')}</PushButton>
      </Show>
    </>
  );
};
