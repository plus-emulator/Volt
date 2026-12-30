import type { Avatar } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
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
  breeding: 'breedpets.widget.title',
};

const BREEDING_RULES: WindowRules = { size: [274, 'auto'], place: 'center' };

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
    <Switch>
      <Match when={openTask() === 'treatment' && condition()}>
        {(shown) => (
          <PetTreatments pet={props.pet} condition={shown()} controls={props.controls} onClose={props.onClose} />
        )}
      </Match>
      <Match when={openTask() !== 'treatment' && openTask()}>
        {(task) => (
          <Panel
            title={readTitle(task())}
            frame={task() === 'training' ? 'light' : undefined}
            rules={task() === 'training' ? { isKeptInside: true } : BREEDING_RULES}
            onClose={props.onClose}
          >
            <Show
              when={task() === 'training'}
              fallback={<PlantBreeding plant={props.pet} controls={props.controls} onClose={props.onClose} />}
            >
              <PetTraining
                pet={props.pet}
                controls={companions}
                onAsk={(trick) => avatar.speak(`${props.pet.name} ${trick}`, 'talk')}
              />
            </Show>
          </Panel>
        )}
      </Match>
    </Switch>
  );
};
