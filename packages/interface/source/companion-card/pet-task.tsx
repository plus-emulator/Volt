import { createHelpOpener } from '../help-page-opener.ts';
import type { Avatar } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetTraining } from './pet-training.tsx';
import { PlantBreeding } from './plant-breeding.tsx';

interface PetTaskProps {
  readonly pet: Avatar;
  readonly task: CompanionTask | undefined;
  readonly controls: Pick<HotelControls, 'avatar' | 'companions' | 'openHelpPage' | 'room' | 'selection' | 'view'>;
  readonly onClose: () => void;
}

const TRAINING_RULES: WindowRules = { size: [195, 'auto'], place: [100, 70], isKeptInside: true };

export const PetTask = (props: PetTaskProps) => {
  const { avatar, companions } = props.controls;
  const readText = useWindowTexts();
  return (
    <Switch>
      <Match when={props.task === 'breeding' && props.pet.canBreed}>
        <PlantBreeding plant={props.pet} controls={props.controls} onClose={props.onClose} />
      </Match>
      <Match when={props.task === 'compost'}>
        <ConfirmationCard
          question={readText('monsterplant.confirm.title.compost')}
          consequence={readText('monsterplant.confirm.desc.compost')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => companions.care.compost(props.pet.accountId)}
          onClose={props.onClose}
        />
      </Match>
      <Match when={props.task === 'training'}>
        <Panel
          title={readText('widgets.pet.commands.title', { name: props.pet.name })}
          frame="light"
          rules={TRAINING_RULES}
          onHelp={createHelpOpener(props.controls, 'help/pets/training')}
          onClose={props.onClose}
        >
          <PetTraining
            pet={props.pet}
            controls={companions}
            onAsk={(trick) => avatar.speak(`${props.pet.name} ${trick}`, 'talk')}
          />
        </Panel>
      </Match>
    </Switch>
  );
};
