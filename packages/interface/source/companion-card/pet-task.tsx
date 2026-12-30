import type { Avatar } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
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

const TASK_TITLES: Partial<Record<CompanionTask, WindowTextKey>> = {
  training: 'widgets.pet.commands.title',
  treatment: 'useproduct.widget.title',
  breeding: 'breedpets.widget.title',
};

export const PetTask = (props: PetTaskProps) => {
  const { avatar, companions } = props.controls;
  const readText = useWindowTexts();
  const condition = followCondition(companions.companions, () => props.pet.accountId);
  const openTask = () => (props.task === 'breeding' && !condition()?.plant?.canBreed ? undefined : props.task);
  const readTitle = (task: CompanionTask): string => {
    const key = TASK_TITLES[task];
    return key ? readText(key, { name: props.pet.name }) : '';
  };
  return (
    <Show when={openTask()}>
      {(task) => (
        <Panel
          title={readTitle(task())}
          frame={task() === 'training' ? 'light' : undefined}
          rules={{ isKeptInside: task() === 'training' }}
          onClose={props.onClose}
        >
          <Switch>
            <Match when={task() === 'training'}>
              <PetTraining
                pet={props.pet}
                controls={companions}
                onAsk={(trick) => avatar.speak(`${props.pet.name} ${trick}`, 'talk')}
              />
            </Match>
            <Match when={task() === 'treatment' && condition()}>
              {(shown) => <PetTreatments pet={props.pet} condition={shown()} controls={props.controls} />}
            </Match>
            <Match when={task() === 'breeding'}>
              <PlantBreeding plant={props.pet} controls={props.controls} onClose={props.onClose} />
            </Match>
          </Switch>
        </Panel>
      )}
    </Show>
  );
};
