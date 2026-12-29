import type { Avatar } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import styles from './companion-card.module.css';
import type { CompanionTask } from './companion-task.ts';
import { followCondition } from './follow-condition.ts';
import { PetTraining } from './pet-training.tsx';
import { PetTreatments } from './pet-treatments.tsx';
import { PlantBreeding } from './plant-breeding.tsx';

interface PetTaskProps {
  readonly pet: Avatar;
  readonly task: CompanionTask | undefined;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

export const PetTask = (props: PetTaskProps) => {
  const { avatar, companions } = props.controls;
  const condition = followCondition(companions.companions, () => props.pet.accountId);
  const openTask = () => (props.task === 'breeding' && !condition()?.plant?.canBreed ? undefined : props.task);
  return (
    <Show when={openTask()}>
      <div class={styles['task']}>
        <Switch>
          <Match when={openTask() === 'training'}>
            <PetTraining
              petId={props.pet.accountId}
              controls={companions}
              onAsk={(trick) => avatar.speak(`${props.pet.name} ${trick}`, 'talk')}
            />
          </Match>
          <Match when={openTask() === 'treatment' && condition()}>
            {(shown) => <PetTreatments pet={props.pet} condition={shown()} controls={props.controls} />}
          </Match>
          <Match when={openTask() === 'breeding'}>
            <PlantBreeding plant={props.pet} controls={props.controls} />
          </Match>
        </Switch>
        <PushButton onPress={props.onClose}>Back</PushButton>
      </div>
    </Show>
  );
};
