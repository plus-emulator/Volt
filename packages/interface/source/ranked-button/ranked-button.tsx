import type { Element as SolidElement } from 'solid-js';
import styles from './ranked-button.module.css';

interface RankedButtonProps {
  readonly rank: number;
  readonly isOwn?: boolean;
  readonly children: SolidElement;
  readonly onPress: () => void;
}

export const RankedButton = (props: RankedButtonProps) => (
  <button
    class={styles['row']}
    type="button"
    aria-current={props.isOwn ? 'true' : undefined}
    onClick={() => props.onPress()}
  >
    <b class={styles['rank']}>{props.rank}</b>
    {props.children}
  </button>
);
