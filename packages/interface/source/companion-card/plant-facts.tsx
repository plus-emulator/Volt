import type { PlantCondition } from '@volt/world';
import { For, Show } from 'solid-js';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { splitSeconds, writeClockPart } from '../write-duration.ts';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';

const describeWellbeing = (seconds: number): string => {
  const [hours, minutes, rest] = splitSeconds(seconds);
  return `${hours}:${writeClockPart(minutes)}:${writeClockPart(rest)}`;
};

const describeGrown = ({ canBreed, secondsToLive }: PlantCondition): string => {
  if (secondsToLive <= 0) return 'This plant has died. A potion can bring it back.';
  return canBreed ? 'Fully grown and ready to breed' : 'Fully grown. It has already bred.';
};

const CLOCK_UNITS = ['h', 'min', 's'];

const GrowthClock = (props: { readonly seconds: number }) => (
  <div class={styles['clock']} role="timer">
    <For each={splitSeconds(props.seconds)}>
      {(amount, index) => (
        <span class={styles['cell']}>
          <b>{writeClockPart(amount)}</b>
          <small>{CLOCK_UNITS[index()]}</small>
        </span>
      )}
    </For>
  </div>
);

export const PlantFacts = (props: { readonly plant: PlantCondition }) => (
  <div class={styles['plant']}>
    <Gauge
      title="Remaining Wellbeing"
      amount={props.plant.secondsToLive}
      highest={props.plant.longestSecondsToLive}
      text={describeWellbeing(props.plant.secondsToLive)}
      look="wellbeing"
    />
    <Show
      when={props.plant.secondsToGrow > 0 && props.plant.secondsToLive > 0}
      fallback={<p class={styles['line']}>{describeGrown(props.plant)}</p>}
    >
      <p class={styles['line']}>Time until grown-up</p>
      <GrowthClock seconds={props.plant.secondsToGrow} />
    </Show>
    <p class={styles['line']}>Rarity level: {describePlantRarity(props.plant.rarity)}</p>
    <b class={styles['rarity']}>{props.plant.rarity}</b>
  </div>
);
