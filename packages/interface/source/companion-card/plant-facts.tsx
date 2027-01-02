import type { PlantCondition } from '@volt/world';
import { Show } from 'solid-js';
import { RarityPlate } from '../rarity-plate/rarity-plate.tsx';
import { UnitClock } from '../unit-clock/unit-clock.tsx';
import { RARITY_TEXT_KEYS } from '../window-text-keys/rarity-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { splitSeconds, writeClockPart } from '../write-duration.ts';
import { Gauge } from './gauge.tsx';
import styles from './pet-facts.module.css';

const describeWellbeing = (seconds: number): string => {
  const [hours, minutes, rest] = splitSeconds(seconds);
  return `${hours}:${writeClockPart(minutes)}:${writeClockPart(rest)}`;
};

const nameRarity = (readText: TextReader, rarity: number): string => {
  const key = RARITY_TEXT_KEYS.find((listed) => listed === `infostand.pet.raritylevel.${rarity}`);
  return key ? readText(key) : String(rarity);
};

export const PlantFacts = (props: { readonly plant: PlantCondition }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['plant']}>
      <Gauge
        title={readText('infostand.pet.text.wellbeing')}
        amount={props.plant.secondsToLive}
        highest={props.plant.longestSecondsToLive}
        text={describeWellbeing(props.plant.secondsToLive)}
        look="wellbeing"
      />
      <Show when={props.plant.secondsToGrow > 0}>
        <p class={styles['line']}>{readText('infostand.pet.text.growth')}</p>
        <UnitClock seconds={props.plant.secondsToGrow} hasHours />
      </Show>
      <p class={styles['line']}>
        {readText('infostand.pet.text.raritylevel', {
          level: nameRarity(readText, props.plant.rarity),
        })}
      </p>
      <span class={styles['rarity']}>
        <RarityPlate level={props.plant.rarity} />
      </span>
    </div>
  );
};
