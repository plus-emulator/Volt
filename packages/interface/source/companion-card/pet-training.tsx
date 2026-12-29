import { createEffect, createMemo, For } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './pet-training.module.css';

interface PetTrainingProps {
  readonly petId: number;
  readonly controls: CompanionControls;
  readonly onAsk: (trick: string) => void;
}

export const PetTraining = (props: PetTrainingProps) => {
  const { commands, companions, loadPetNames } = props.controls;
  const petNames = createMemo(() => loadPetNames());
  const latestTricks = followSource(companions, ({ petTricks }) => petTricks);
  const training = () => (latestTricks()?.petId === props.petId ? latestTricks() : undefined);
  createEffect(() => props.petId, commands.requestTricks);
  return (
    <div class={styles['tricks']}>
      <For each={training()?.tricks}>
        {(trick) => (
          <PushButton
            isDisabled={!training()?.learnedTricks.has(trick)}
            onPress={() => props.onAsk(petNames().nameTrick(trick))}
          >
            {petNames().nameTrick(trick)}
          </PushButton>
        )}
      </For>
    </div>
  );
};
