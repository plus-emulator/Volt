import type { Avatar } from '@volt/world';
import { createEffect, createMemo, For } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { createPause } from '../create-pause.ts';
import { followSource } from '../follow-source.ts';
import { PetFigure } from '../pet-figure/pet-figure.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './pet-training.module.css';

interface PetTrainingProps {
  readonly pet: Avatar;
  readonly controls: CompanionControls;
  readonly onAsk: (trick: string) => void;
}

const LISTENING_PAUSE = 1100;

export const PetTraining = (props: PetTrainingProps) => {
  const { commands, companions, loadPetNames } = props.controls;
  const petNames = createMemo(() => loadPetNames());
  const latestTricks = followSource(companions, ({ petTricks }) => petTricks);
  const training = () => (latestTricks()?.petId === props.pet.accountId ? latestTricks() : undefined);
  const { isPausing, start } = createPause(LISTENING_PAUSE);
  const ask = (trick: string): void => {
    props.onAsk(trick);
    start();
  };
  createEffect(() => props.pet.accountId, commands.requestTricks);
  return (
    <div class={styles['training']}>
      <div class={styles['pet']}>
        <span class={styles['picture']}>
          <PetFigure pet={props.pet} />
        </span>
        <span>{props.pet.name}</span>
      </div>
      <div class={styles['tricks']}>
        <For each={training()?.tricks}>
          {(trick) => (
            <PushButton
              isDisabled={isPausing() || !training()?.learnedTricks.has(trick)}
              onPress={() => ask(petNames().findCommand(trick))}
            >
              {petNames().nameTrick(trick)}
            </PushButton>
          )}
        </For>
      </div>
    </div>
  );
};
