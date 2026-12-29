import type { PlantCondition } from '@volt/world';
import { describeDuration } from '../describe-duration.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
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
  <>
    <p class={styles['fact']}>Rarity: {describePlantRarity(props.plant.rarity)}</p>
    <p class={styles['fact']}>{describeGrowth(props.plant)}</p>
    <div class={styles['meters']}>
      <span>Water</span>
      <meter
        class={styles['meter']}
        max={props.plant.longestSecondsToLive}
        value={props.plant.secondsToLive}
        aria-label="Water"
      />
      <span>{describeThirst(props.plant)}</span>
    </div>
  </>
);
