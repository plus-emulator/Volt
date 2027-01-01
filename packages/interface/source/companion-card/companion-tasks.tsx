import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { BotTask } from './bot-task.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetTask } from './pet-task.tsx';

interface CompanionTasksProps {
  readonly target: Avatar;
  readonly task: CompanionTask | undefined;
  readonly controls: Pick<HotelControls, 'avatar' | 'companions' | 'openHelpPage' | 'room' | 'selection' | 'view'>;
  readonly onClose: () => void;
}

export const CompanionTasks = (props: CompanionTasksProps) => (
  <Show
    when={props.target.kind === 'pet'}
    fallback={
      <BotTask
        bot={props.target}
        task={props.task}
        controls={props.controls.companions}
        followAvatar={props.controls.view.followAvatar}
        onClose={props.onClose}
      />
    }
  >
    <PetTask pet={props.target} task={props.task} controls={props.controls} onClose={props.onClose} />
  </Show>
);
