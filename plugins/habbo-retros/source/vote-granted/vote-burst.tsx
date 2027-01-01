import { For } from 'solid-js';
import styles from './vote-granted.module.css';

const PIECES = Array.from({ length: 12 }, (_piece, position) => position);

export const VoteBurst = () => (
  <span class={styles['burst']}>
    <For each={PIECES}>{() => <i />}</For>
  </span>
);
