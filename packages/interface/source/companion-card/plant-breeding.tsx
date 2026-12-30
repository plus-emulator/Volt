import { type Avatar, findPetSpecies } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BreedingPlant } from './breeding-plant.tsx';
import styles from './plant-breeding.module.css';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room } = props.controls;
  const readText = useWindowTexts();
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
      <p>{readText('breedpets.widget.text')}</p>
      <p class={styles['info']}>{readText('breedpets.widget.info')}</p>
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
            <BreedingPlant plant={props.plant} />
            <BreedingPlant plant={shown()} />
          </div>
        )}
      </Show>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onClose}>{readText('breedpets.widget.cancel')}</PushButton>
        <LookButton look="thick" isMainAction isDisabled={!partner()} onPress={() => breed(partner()?.accountId ?? 0)}>
          {readText('breedpets.widget.use')}
        </LookButton>
      </div>
    </div>
  );
};
