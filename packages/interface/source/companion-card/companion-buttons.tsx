import { type Avatar, type CompanionPermissions, findPetSpecies } from '@volt/world';
import { Show } from 'solid-js';
import { FlatButtons } from '../flat-buttons/flat-buttons.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './companion-card.module.css';
import type { CompanionTask } from './companion-task.ts';
import { followCondition } from './follow-condition.ts';
import { ScratchButton } from './scratch-button.tsx';
import { isThirsty, WaterButton } from './water-button.tsx';

interface CompanionButtonsProps {
  readonly target: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: Pick<HotelControls, 'companions' | 'links' | 'player'>;
  readonly onStart: (task: CompanionTask) => void;
}

const FOOD_SHOP_LINK = 'catalog/open/pet_accessories';

export const CompanionButtons = (props: CompanionButtonsProps) => {
  const { companions, links, player } = props.controls;
  const readText = useWindowTexts();
  const isAnimal = () => props.target.kind === 'pet' && !isPlant();
  const isPlant = () => findPetSpecies(props.target) === 'plant';
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const condition = followCondition(companions.companions, () => props.target.accountId);
  const thirstyPlant = () => {
    const plant = condition()?.plant;
    return plant && isThirsty(plant) ? plant : undefined;
  };
  const pickUp = (): void => companions.commands.pickUp({ kind: kind(), id: props.target.accountId });
  return (
    <FlatButtons>
      <div class={styles['buttons']}>
        <Show when={isAnimal() ? props.permissions.canChange : props.permissions.canPickUp}>
          <PushButton onPress={pickUp}>{readText('infostand.button.pickup')}</PushButton>
        </Show>
        <Show when={isAnimal() && props.permissions.canChange}>
          <PushButton onPress={() => props.onStart('training')}>{readText('infostand.button.train')}</PushButton>
        </Show>
        <Show when={isAnimal()}>
          <PushButton onPress={() => links.follow(FOOD_SHOP_LINK)}>{readText('infostand.button.buyfood')}</PushButton>
          <ScratchButton petId={props.target.accountId} player={player} onScratch={companions.commands.scratch} />
        </Show>
        <Show when={thirstyPlant()}>
          {(plant) => <WaterButton petId={props.target.accountId} plant={plant()} onWater={companions.care.water} />}
        </Show>
        <Show when={isAnimal() && props.permissions.canPickUp}>
          <PushButton onPress={pickUp}>{readText('infostand.button.petkick')}</PushButton>
        </Show>
        <Show when={props.permissions.canMove}>
          <PushButton onPress={() => companions.turn(props.target)}>{readText('infostand.button.rotate')}</PushButton>
          <PushButton onPress={() => companions.move(props.target)}>{readText('infostand.button.move')}</PushButton>
        </Show>
      </div>
    </FlatButtons>
  );
};
