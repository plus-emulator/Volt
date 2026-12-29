import { type Avatar, findCompanionPermissions } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { BotTask } from './bot-task.tsx';
import styles from './companion-card.module.css';
import { CompanionMenu } from './companion-menu.tsx';
import type { CompanionTask } from './companion-task.ts';
import { PetFacts } from './pet-facts.tsx';
import { PetTask } from './pet-task.tsx';

interface CompanionCardProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

export const CompanionCard = (props: CompanionCardProps) => {
  const { companions, contributions, player, room, selection, view } = props.controls;
  const [task, setTask] = createSignal<CompanionTask | undefined>();
  const closeTask = (): void => {
    setTask(undefined);
  };
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const isPet = () => kind() === 'pet';
  const petNames = createMemo(() => companions.loadPetNames());
  const permissions = followSource(room, () => findCompanionPermissions(room, player, props.target));
  const hasMenu = () => isPet() || permissions().canChange || permissions().canPickUp || permissions().canMove;
  return (
    <>
      <SelectionCard label={`Selected ${kind()}`} title={props.target.name} onClose={selection.deselect}>
        <div class={styles['looks']}>
          <span class={styles['portrait']} data-kind={kind()}>
            <Loading>
              <FigureImage avatar={props.target} loadFigureImage={view.loadFigureImage} />
            </Loading>
          </span>
          <p class={styles['words']}>{isPet() ? petNames().nameFigure(props.target.figure) : props.target.motto}</p>
        </div>
        <Show when={isPet()}>
          <PetFacts petId={props.target.accountId} controls={companions} />
        </Show>
        <p class={styles['owner']}>Owner: {props.target.owner?.name}</p>
        <PlacedParts parts={contributions.parts.avatarCard} place={{ avatar: props.target }} />
        <TargetButtons buttons={contributions.buttons.companion} target={props.target} />
        <Show
          when={isPet()}
          fallback={<BotTask bot={props.target} task={task()} controls={companions} onClose={closeTask} />}
        >
          <PetTask pet={props.target} task={task()} controls={props.controls} onClose={closeTask} />
        </Show>
      </SelectionCard>
      <Show when={hasMenu()}>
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
