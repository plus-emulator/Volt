import { For } from 'solid-js';
import { createClock } from '../create-clock.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { writeClockPart } from '../write-duration.ts';
import styles from './countdown-clock.module.css';
import { splitTimeLeft } from './split-time-left.ts';

export const CountdownClock = (props: { readonly endsAt: number }) => {
  loadPanelArt('countdown-clock');
  const readText = useWindowTexts();
  const now = createClock(MILLISECONDS_PER_SECOND);
  return (
    <div class={styles['clock']} role="timer">
      <For each={splitTimeLeft((props.endsAt - now()) / MILLISECONDS_PER_SECOND)} keyed={({ unit }) => unit}>
        {(part) => (
          <span class={styles['cell']}>
            <b>{writeClockPart(part().amount)}</b>
            <small>{readText(`countdown_clock_unit_${part().unit}`)}</small>
          </span>
        )}
      </For>
    </div>
  );
};
