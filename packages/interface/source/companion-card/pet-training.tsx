import type { Avatar } from '@volt/world';
import { createEffect, createMemo, For, Loading } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './pet-training.module.css';

interface PetTrainingProps {
  readonly pet: Avatar;
  readonly controls: CompanionControls;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onAsk: (trick: string) => void;
}

export const PetTraining = (props: PetTrainingProps) => {
  const { commands, companions, loadPetNames } = props.controls;
  const petNames = createMemo(() => loadPetNames());
  const latestTricks = followSource(companions, ({ petTricks }) => petTricks);
  const training = () => (latestTricks()?.petId === props.pet.accountId ? latestTricks() : undefined);
  createEffect(() => props.pet.accountId, commands.requestTricks);
  return (
    <div class={styles['training']}>
      <div class={styles['pet']}>
        <span class={styles['picture']}>
          <Loading>
            <FigureImage avatar={props.pet} loadFigureImage={props.loadFigureImage} />
          </Loading>
        </span>
        <strong>{props.pet.name}</strong>
      </div>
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
    </div>
  );
};
