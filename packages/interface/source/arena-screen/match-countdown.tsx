import { type Accessor, createMemo } from 'solid-js';
import styles from './match-countdown.module.css';

const FIRST_NUMBER = 5;

export const MatchCountdown = (props: { readonly secondsLeft: Accessor<number> }) => {
  const hasCounted = createMemo<boolean>((before) => before || props.secondsLeft() > 0);
  const stage = (): string | undefined => {
    const seconds = props.secondsLeft();
    if (seconds > FIRST_NUMBER) return undefined;
    if (seconds > 0) return String(seconds);
    return hasCounted() ? 'blast' : undefined;
  };
  return (
    <output class={styles['countdown']} data-stage={stage()}>
      {props.secondsLeft() || ''}
    </output>
  );
};
