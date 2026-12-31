import { type Accessor, createMemo, Show } from 'solid-js';
import styles from './match-countdown.module.css';

export const MatchCountdown = (props: { readonly secondsLeft: Accessor<number> }) => {
  const hasBegun = createMemo<boolean>((before) => before || props.secondsLeft() > 0);
  return (
    <Show when={hasBegun()}>
      <output class={styles['countdown']}>{props.secondsLeft() || ''}</output>
    </Show>
  );
};
