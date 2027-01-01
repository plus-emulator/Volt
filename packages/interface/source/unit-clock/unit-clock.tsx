import { For } from 'solid-js';
import { splitSeconds, writeClockPart } from '../write-duration.ts';
import styles from './unit-clock.module.css';

interface UnitClockProps {
  readonly seconds: number;
  readonly hasHours?: boolean;
}

const CLOCK_UNITS = ['h', 'min', 's'];

export const UnitClock = (props: UnitClockProps) => {
  const parts = () => splitSeconds(props.seconds).map((amount, place) => ({ amount, unit: CLOCK_UNITS[place] }));
  return (
    <div class={styles['clock']} role="timer">
      <For each={parts().slice(props.hasHours ? 0 : 1)} keyed={false}>
        {(part) => (
          <span class={styles['cell']}>
            <b>{writeClockPart(part().amount)}</b>
            <small>{part().unit}</small>
          </span>
        )}
      </For>
    </div>
  );
};
