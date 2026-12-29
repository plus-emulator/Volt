import { type Avatar, findCompanionPermissions } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { BotFacts } from './bot-facts.tsx';
import { BotTask } from './bot-task.tsx';
import { CompanionButtons } from './companion-buttons.tsx';
import { CompanionMenu } from './companion-menu.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetFacts } from './pet-facts.tsx';
import { PetTask } from './pet-task.tsx';

interface CompanionCardProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

const CompanionFacts = (props: CompanionCardProps) => {
  const { badges, companions, view } = props.controls;
  const petNames = createMemo(() => companions.loadPetNames());
  return (
    <Show
      when={props.target.kind === 'pet'}
      fallback={<BotFacts bot={props.target} loadFigureImage={view.loadFigureImage} locateBadge={badges.locateBadge} />}
    >
      <PetFacts
        pet={props.target}
        breed={petNames().nameFigure(props.target.figure)}
        controls={companions}
        loadFigureImage={view.loadFigureImage}
      />
    </Show>
  );
};

export const CompanionCard = (props: CompanionCardProps) => {
  const { companions, contributions, player, room, selection } = props.controls;
  const [task, setTask] = createSignal<CompanionTask | undefined>();
  const closeTask = (): void => {
    setTask(undefined);
  };
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const isPet = () => kind() === 'pet';
  const permissions = followSource(room, () => findCompanionPermissions(room, player, props.target));
  onSettled(() => companions.loadArt());
  return (
    <>
      <SelectionCard
        label={`Selected ${kind()}`}
        isCentred={isPet()}
        title={props.target.name}
        onClose={selection.deselect}
        commands={
          <CompanionButtons
            target={props.target}
            permissions={permissions()}
            controls={props.controls}
            onStart={setTask}
          />
        }
      >
        <CompanionFacts target={props.target} controls={props.controls} />
        <PlacedParts parts={contributions.parts.avatarCard} place={{ avatar: props.target }} />
        <TargetButtons buttons={contributions.buttons.companion} target={props.target} />
        <Show
          when={isPet()}
          fallback={<BotTask bot={props.target} task={task()} controls={companions} onClose={closeTask} />}
        >
          <PetTask pet={props.target} task={task()} controls={props.controls} onClose={closeTask} />
        </Show>
      </SelectionCard>
      <Show when={isPet() || permissions().canChange}>
        <CompanionMenu
          target={props.target}
          kind={kind()}
          permissions={permissions()}
          controls={props.controls}
          onStart={setTask}
        />
      </Show>
    </>
  );
};
