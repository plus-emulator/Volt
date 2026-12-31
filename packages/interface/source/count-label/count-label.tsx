import { Show } from 'solid-js';
import styles from './count-label.module.css';

export const CountLabel = (props: { readonly count: number }) => (
  <Show when={props.count > 1}>
    <span class={styles['count']}>x{props.count}</span>
  </Show>
);
