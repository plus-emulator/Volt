import { type Avatar, type CompanionPermissions, findPetSpecies } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';
import { ScratchButton } from './scratch-button.tsx';

interface CompanionButtonsProps {
  readonly target: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: RoomControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const CompanionButtons = (props: CompanionButtonsProps) => {
  const { companions, player } = props.controls;
  const readText = useWindowTexts();
  const isAnimal = () => props.target.kind === 'pet' && findPetSpecies(props.target) !== 'plant';
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const pickUp = (): void => companions.commands.pickUp({ kind: kind(), id: props.target.accountId });
  return (
    <>
      <Show when={props.permissions.canMove}>
        <PushButton onPress={() => companions.move(props.target)}>{readText('infostand.button.move')}</PushButton>
        <PushButton onPress={() => companions.turn(props.target)}>{readText('infostand.button.rotate')}</PushButton>
      </Show>
      <Show when={isAnimal()}>
        <ScratchButton petId={props.target.accountId} player={player} onScratch={companions.commands.scratch} />
        <PushButton onPress={companions.openFoodShop}>{readText('infostand.button.buyfood')}</PushButton>
      </Show>
      <Show when={isAnimal() && props.permissions.canChange}>
        <PushButton onPress={() => props.onStart('training')}>{readText('infostand.button.train')}</PushButton>
      </Show>
      <Show when={props.permissions.canPickUp}>
        <PushButton onPress={pickUp}>{readText('infostand.button.pickup')}</PushButton>
      </Show>
    </>
  );
};
