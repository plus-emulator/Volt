import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { splitSeconds, writeClockPart } from '../write-duration.ts';
import styles from './wired-offers.module.css';

const SHOWN_SECONDS = 120;

export const TimeLeft = (props: { readonly endsAt: number | undefined }) => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.endsAt);
  const describe = (): string => {
    const [, minutes, seconds] = splitSeconds(secondsLeft());
    return readText('inventory.wired_trading.seconds_left', { minutes, seconds: writeClockPart(seconds) });
  };
  return (
    <Show when={props.endsAt !== undefined && secondsLeft() < SHOWN_SECONDS}>
      <span class={styles['time']}>{describe()}</span>
    </Show>
  );
};
