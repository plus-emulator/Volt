import { type Avatar, findPetSpecies } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { BreedingPlant } from './breeding-plant.tsx';
import styles from './plant-breeding.module.css';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room, view } = props.controls;
  const isPartner = (avatar: Avatar): boolean =>
    avatar.canBreed &&
    avatar.roomIndex !== props.plant.roomIndex &&
    avatar.owner?.id === props.plant.owner?.id &&
    findPetSpecies(avatar) === 'plant';
  const partners = followSource(room, ({ avatars }) => [...avatars.values()].filter(isPartner));
  const [chosenId, setChosenId] = createSignal<number>();
  const partner = createMemo(() => partners().find(({ accountId }) => accountId === chosenId()) ?? partners()[0]);
  const breed = (partnerId: number): void => {
    companions.commands.care.breed(props.plant.accountId, partnerId);
    props.onClose();
  };
  return (
    <div class={styles['breeding']}>
      <p>Do you want to breed these plants and generate new seeds?</p>
      <p class={styles['info']}>Plants can be bred only once!</p>
      <Show when={partners().length > 1}>
        <SelectField
          title="Partner"
          options={partners().map(({ accountId, name }) => ({ value: accountId, title: name }))}
          value={partner()?.accountId ?? 0}
          onChange={setChosenId}
        />
      </Show>
      <Show when={partner()} fallback={<p>You need a second plant that is fully grown, alive and has not bred yet.</p>}>
        {(shown) => (
          <div class={styles['plants']}>
            <BreedingPlant plant={props.plant} loadFigureImage={view.loadFigureImage} />
            <BreedingPlant plant={shown()} loadFigureImage={view.loadFigureImage} />
          </div>
        )}
      </Show>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onClose}>Cancel</PushButton>
        <PushButton isMainAction isDisabled={!partner()} onPress={() => breed(partner()?.accountId ?? 0)}>
          Breed
        </PushButton>
      </div>
    </div>
  );
};
