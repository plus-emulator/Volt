import { type Avatar, findCompanionPermissions } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { BotFacts } from './bot-facts.tsx';
import { CompanionButtons } from './companion-buttons.tsx';
import { CompanionMenu } from './companion-menu.tsx';
import type { CompanionTask } from './companion-task.ts';
import { CompanionTasks } from './companion-tasks.tsx';
import { PetFacts } from './pet-facts.tsx';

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
  const { contributions, player, room, selection } = props.controls;
  const [task, setTask] = createSignal<CompanionTask | undefined>();
  const closeTask = (): void => {
    setTask(undefined);
  };
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const isPet = () => kind() === 'pet';
  const permissions = followSource(room, () => findCompanionPermissions(room, player, props.target));
  loadPanelArt('companions');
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
      </SelectionCard>
      <CompanionTasks target={props.target} task={task()} controls={props.controls} onClose={closeTask} />
      <Show when={(isPet() || permissions().canChange) && (isPet() || !task())}>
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
