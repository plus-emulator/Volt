import { createEffect, For, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import styles from './pet-facts.module.css';

interface PetFactsProps {
  readonly petId: number;
  readonly controls: CompanionControls;
}

const METERS = [
  { title: 'Experience', amount: 'experience', highest: 'experienceGoal' },
  { title: 'Energy', amount: 'energy', highest: 'fullEnergy' },
  { title: 'Happiness', amount: 'happiness', highest: 'fullHappiness' },
] as const;

const countDays = (days: number): string => (days === 1 ? '1 day' : `${days} days`);

export const PetFacts = (props: PetFactsProps) => {
  const { commands, companions } = props.controls;
  const latestCondition = followSource(companions, ({ petCondition }) => petCondition);
  const condition = () => (latestCondition()?.id === props.petId ? latestCondition() : undefined);
  createEffect(() => props.petId, commands.requestCondition);
  return (
    <Show when={condition()}>
      {(pet) => (
        <>
          <p class={styles['fact']}>
            Level {pet().level} of {pet().highestLevel}, {countDays(pet().ageInDays)} old
          </p>
          <div class={styles['meters']}>
            <For each={METERS}>
              {({ amount, highest, title }) => (
                <>
                  <span>{title}</span>
                  <meter class={styles['meter']} max={pet()[highest]} value={pet()[amount]} aria-label={title} />
                  <span>
                    {pet()[amount]}/{pet()[highest]}
                  </span>
                </>
              )}
            </For>
          </div>
          <p class={styles['fact']}>Scratches: {pet().scratches}</p>
        </>
      )}
    </Show>
  );
};
