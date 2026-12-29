import type { PetCondition } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';

const METERS = [
  { title: 'Happiness', amount: 'happiness', highest: 'fullHappiness' },
  { title: 'Experience', amount: 'experience', highest: 'experienceGoal' },
  { title: 'Energy', amount: 'energy', highest: 'fullEnergy' },
] as const;

export const PetGauges = (props: { readonly condition: PetCondition }) => (
  <>
    <div class={styles['status']}>
      <For each={METERS}>
        {({ amount, highest, title }) => (
          <Gauge title={title} amount={props.condition[amount]} highest={props.condition[highest]} look={amount} />
        )}
      </For>
    </div>
    <p class={styles['scratches']}>
      <ArtIcon name="scratch" title="" />
      Been scratched: {props.condition.scratches}
    </p>
  </>
);
