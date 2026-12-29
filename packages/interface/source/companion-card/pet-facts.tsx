import { createEffect, For, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followCondition } from './follow-condition.ts';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';
import { PlantFacts } from './plant-facts.tsx';

interface PetFactsProps {
  readonly petId: number;
  readonly controls: CompanionControls;
}

const METERS = [
  { title: 'Happiness', amount: 'happiness', highest: 'fullHappiness' },
  { title: 'Experience', amount: 'experience', highest: 'experienceGoal' },
  { title: 'Energy', amount: 'energy', highest: 'fullEnergy' },
] as const;

const countDays = (days: number): string => (days === 1 ? '1 day' : `${days} days`);

export const PetFacts = (props: PetFactsProps) => {
  const { commands, companions } = props.controls;
  const condition = followCondition(companions, () => props.petId);
  createEffect(() => props.petId, commands.requestCondition);
  return (
    <Show when={condition()}>
      {(pet) => (
        <Show
          when={pet().plant}
          fallback={
            <div class={styles['facts']}>
              <b class={styles['level']}>
                Level: {pet().level} / {pet().highestLevel}
              </b>
              <For each={METERS}>
                {({ amount, highest, title }) => (
                  <Gauge title={title} amount={pet()[amount]} highest={pet()[highest]} look={amount} />
                )}
              </For>
              <span>Been scratched: {pet().scratches}</span>
              <span>Age: {countDays(pet().ageInDays)}</span>
            </div>
          }
        >
          {(plant) => <PlantFacts plant={plant()} />}
        </Show>
      )}
    </Show>
  );
};
