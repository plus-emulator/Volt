import { type Avatar, type CompanionPermissions, findPetSpecies } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followRiddenPet } from '../follow-ridden-pet.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';
import { followCondition } from './follow-condition.ts';
import { HorseCommands } from './horse-commands.tsx';
import { KeepingCommands } from './keeping-commands.tsx';
import { ScratchButton } from './scratch-button.tsx';
import { WaterButton } from './water-button.tsx';

export interface PetCommandListProps {
  readonly pet: Avatar;
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'contents' | 'links' | 'player' | 'room'>;
  readonly permissions: CompanionPermissions;
  readonly onStart: (task: CompanionTask) => void;
}

export const PetCommandList = (props: PetCommandListProps) => {
  const { companions, player } = props.controls;
  const { care, commands } = companions;
  const readText = useWindowTexts();
  const condition = followCondition(companions.companions, () => props.pet.accountId);
  const isCarrying = followCarriedItem(props.controls);
  const riddenPet = followRiddenPet(props.controls);
  const isRiding = () => riddenPet()?.accountId === props.pet.accountId;
  const species = () => findPetSpecies(props.pet);
  return (
    <>
      <Show when={isRiding()}>
        <MenuCommand onPress={() => care.dismount(props.pet.accountId)}>
          {readText('infostand.button.dismount')}
        </MenuCommand>
      </Show>
      <Show when={!isRiding() && species() === 'horse' && condition()}>
        {(shown) => (
          <HorseCommands
            horse={props.pet}
            condition={shown()}
            controls={props.controls}
            isOwn={props.permissions.canChange}
          />
        )}
      </Show>
      <Show when={species() !== 'plant'}>
        <ScratchButton petId={props.pet.accountId} player={player} onScratch={commands.scratch} />
      </Show>
      <Show when={!condition()?.plant?.canRevive && condition()?.plant}>
        {(plant) => <WaterButton petId={props.pet.accountId} plant={plant()} onWater={care.water} />}
      </Show>
      <Show when={isCarrying()}>
        <MenuCommand onPress={() => care.giveCarriedItem(props.pet.accountId)}>
          {readText('avatar.widget.pass_hand_item')}
        </MenuCommand>
      </Show>
      <Show when={!isRiding()}>
        <KeepingCommands {...props} condition={condition()} />
      </Show>
    </>
  );
};
