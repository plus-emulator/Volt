import type { Avatar } from '@volt/world';
import { createSignal, type Element as SolidElement, Match, Show, Switch } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { followCondition } from './follow-condition.ts';
import { PetCommandList, type PetTask } from './pet-command-list.tsx';
import { PetTraining } from './pet-training.tsx';
import { PetTreatments } from './pet-treatments.tsx';
import { PlantBreeding } from './plant-breeding.tsx';

interface PetCommandsProps {
  readonly pet: Avatar;
  readonly controls: RoomControls;
  readonly isOwn: boolean;
  readonly children: SolidElement;
}

export const PetCommands = (props: PetCommandsProps) => {
  const { avatar, companions } = props.controls;
  const [task, setTask] = createSignal<PetTask | undefined>();
  const condition = followCondition(companions.companions, () => props.pet.accountId);
  const openTask = () => (task() === 'breeding' && !condition()?.plant?.canBreed ? undefined : task());
  return (
    <Show
      when={openTask()}
      fallback={
        <>
          <PetCommandList
            pet={props.pet}
            condition={condition()}
            controls={props.controls}
            isOwn={props.isOwn}
            onStart={setTask}
          />
          {props.children}
        </>
      }
    >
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
      <PushButton onPress={() => setTask(undefined)}>Back</PushButton>
    </Show>
  );
};
