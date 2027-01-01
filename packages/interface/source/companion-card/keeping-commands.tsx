import { findPetSpecies, type PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../menu-frame/menu-command.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { PetCommandListProps } from './pet-command-list.tsx';
import { PlantCommands } from './plant-commands.tsx';

interface KeepingCommandsProps extends PetCommandListProps {
  readonly condition: PetCondition | undefined;
}

export const KeepingCommands = (props: KeepingCommandsProps) => {
  const { care, commands } = props.controls.companions;
  const readText = useWindowTexts();
  const petId = () => props.pet.accountId;
  const isOwn = () => props.permissions.canChange;
  return (
    <>
      <Show when={isOwn() && findPetSpecies(props.pet) !== 'plant'}>
        <MenuCommand onPress={() => props.onStart('training')}>{readText('infostand.button.train')}</MenuCommand>
      </Show>
      <Show when={props.permissions.canPickUp}>
        <MenuCommand onPress={() => commands.pickUp({ kind: 'pet', id: petId() })}>
          {readText('infostand.button.pickup')}
        </MenuCommand>
      </Show>
      <Show when={isOwn() && props.condition?.hasSaddle}>
        <MenuCommand isDisabled={props.pet.isRidden} onPress={() => care.takeOffSaddle(petId())}>
          {readText('infostand.button.saddleoff')}
        </MenuCommand>
      </Show>
      <Show when={isOwn() && props.condition?.plant}>
        {(plant) => (
          <PlantCommands
            petId={petId()}
            plant={plant()}
            controls={props.controls}
            onBreed={() => props.onStart('breeding')}
            onCompost={() => props.onStart('compost')}
          />
        )}
      </Show>
    </>
  );
};
