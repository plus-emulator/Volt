import { For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { writeClockPart } from '../write-duration.ts';
import styles from './release-clock.module.css';

const UNITS = [
  { name: 'weeks', seconds: 604_800, most: 100 },
  { name: 'days', seconds: 86_400, most: 7 },
  { name: 'hours', seconds: 3600, most: 24 },
  { name: 'minutes', seconds: 60, most: 60 },
  { name: 'seconds', seconds: 1, most: 60 },
] as const;

const SHOWN_UNITS = 3;

const listUnits = (secondsLeft: number) => {
  const largest = UNITS.findIndex(({ seconds }) => secondsLeft >= seconds);
  const first = largest < 0 ? UNITS.length : largest;
  return UNITS.slice(Math.min(first, UNITS.length - SHOWN_UNITS)).slice(0, SHOWN_UNITS);
};

export const ReleaseClock = (props: { readonly secondsLeft: number }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['clock']} role="timer">
      <For each={listUnits(props.secondsLeft)}>
        {({ most, name, seconds }) => (
          <span class={styles['unit']}>
            <strong class={styles['amount']}>{writeClockPart(Math.floor(props.secondsLeft / seconds) % most)}</strong>
            {readText(`countdown_clock_unit_${name}`)}
          </span>
        )}
      </For>
    </div>
  );
};
