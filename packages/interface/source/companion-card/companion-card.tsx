import { type Avatar, type CompanionPermissions, findCompanionPermissions, hasGuideChoices } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTexts } from '../window-text-provider.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { BotFacts } from './bot-facts.tsx';
import { CompanionButtons } from './companion-buttons.tsx';
import { CompanionMenu } from './companion-menu.tsx';
import styles from './companion-card.module.css';
import type { CompanionTask } from './companion-task.ts';
import { CompanionTasks } from './companion-tasks.tsx';
import { PetFacts } from './pet-facts.tsx';

interface CompanionFactsProps {
  readonly target: Avatar;
  readonly controls: HotelControls;
}

interface CompanionCardProps extends CompanionFactsProps {
  readonly guideTexts: () => WindowTexts;
}

const hasSamePermissions = (first: CompanionPermissions, second: CompanionPermissions): boolean =>
  first.canChange === second.canChange && first.canPickUp === second.canPickUp && first.canMove === second.canMove;

const CompanionFacts = (props: CompanionFactsProps) => {
  const { announcements, badges, companions } = props.controls;
  const petNames = createMemo(() => companions.loadPetNames());
  return (
    <Show
      when={props.target.kind === 'pet'}
      fallback={<BotFacts bot={props.target} announcements={announcements} locateBadge={badges.locateBadge} />}
    >
      <PetFacts pet={props.target} breed={petNames().nameFigure(props.target.figure)} controls={companions} />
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
  const permissions = createMemo(
    followSource(room, () => findCompanionPermissions(room, player, props.target)),
    { equals: hasSamePermissions },
  );
  const hasCommands = () =>
    isPet() || permissions().canChange || permissions().canPickUp || hasGuideChoices(props.target.botMenu);
  const hasMoreButtons = followSource(contributions.buttons.companion, ({ entries }) => entries.length > 0);
  loadPanelArt('companions');
  return (
    <>
      <SelectionCard
        label={`Selected ${kind()}`}
        isCentred={isPet()}
        title={<span class={styles['name']}>{props.target.name}</span>}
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
      </SelectionCard>
      <CompanionTasks target={props.target} task={task()} controls={props.controls} onClose={closeTask} />
      <Show when={selection.isMenuOpen() && (hasCommands() || hasMoreButtons())}>
        <Loading>
          <CompanionMenu
            target={props.target}
            permissions={permissions()}
            controls={props.controls}
            texts={props.guideTexts}
            onStart={setTask}
          />
        </Loading>
      </Show>
    </>
  );
};
