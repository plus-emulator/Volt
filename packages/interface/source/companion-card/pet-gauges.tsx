import type { PetCondition } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';

const METERS = [
  { amount: 'happiness', highest: 'fullHappiness' },
  { amount: 'experience', highest: 'experienceGoal' },
  { amount: 'energy', highest: 'fullEnergy' },
] as const;

export const PetGauges = (props: { readonly condition: PetCondition }) => {
  const readText = useWindowTexts();
  return (
    <>
      <div class={styles['status']}>
        <For each={METERS}>
          {({ amount, highest }) => (
            <Gauge
              title={readText(`infostand.pet.text.${amount}`)}
              amount={props.condition[amount]}
              highest={props.condition[highest]}
              look={amount}
            />
          )}
        </For>
      </div>
      <p class={styles['scratches']}>
        <ArtIcon name="scratch" title="" />
        {readText('infostand.text.petrespect', { count: props.condition.scratches })}
      </p>
    </>
  );
};
