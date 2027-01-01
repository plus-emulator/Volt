import { Show } from 'solid-js';
import styles from './prize-pages.module.css';

interface PrizePagesProps {
  readonly page: number;
  readonly pageCount: number;
  readonly waitingBefore: number;
  readonly waitingAfter: number;
  readonly onTurn: (page: number) => void;
}

export const PrizePages = (props: PrizePagesProps) => (
  <>
    <button
      class={[styles['turn'], styles['back']]}
      type="button"
      aria-label="Earlier rewards"
      disabled={props.page <= 0}
      onClick={() => props.onTurn(props.page - 1)}
    />
    <button
      class={[styles['turn'], styles['forward']]}
      type="button"
      aria-label="Later rewards"
      disabled={props.page >= props.pageCount - 1}
      onClick={() => props.onTurn(props.page + 1)}
    />
    <Show when={props.waitingBefore > 0}>
      <span class={[styles['waiting'], styles['before']]}>{props.waitingBefore}</span>
    </Show>
    <Show when={props.waitingAfter > 0}>
      <span class={[styles['waiting'], styles['after']]}>{props.waitingAfter}</span>
    </Show>
  </>
);
