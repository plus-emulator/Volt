import type { PlantCondition } from '@volt/world';
import { describeDuration } from '../describe-duration.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';

const SECONDS_PER_MINUTE = 60;

const describeGrowth = ({ canBreed, secondsToGrow, secondsToLive }: PlantCondition): string => {
  if (secondsToLive <= 0) return 'This plant has died. A potion can bring it back.';
  if (secondsToGrow > 0) return `Fully grown in ${describeDuration(secondsToGrow / SECONDS_PER_MINUTE)}`;
  return canBreed ? 'Fully grown and ready to breed' : 'Fully grown. It has already bred.';
};

const describeThirst = ({ secondsToLive }: PlantCondition): string =>
  secondsToLive > 0 ? describeDuration(secondsToLive / SECONDS_PER_MINUTE) : 'None';

export const PlantFacts = (props: { readonly plant: PlantCondition }) => (
  <div class={styles['facts']}>
    <Gauge
      title="Remaining Wellbeing"
      amount={props.plant.secondsToLive}
      highest={props.plant.longestSecondsToLive}
      text={describeThirst(props.plant)}
      look="wellbeing"
    />
    <span>{describeGrowth(props.plant)}</span>
    <span>Rarity level: {describePlantRarity(props.plant.rarity)}</span>
  </div>
);
