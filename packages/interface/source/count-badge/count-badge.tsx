import { Show } from 'solid-js';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import styles from './count-badge.module.css';

interface CountBadgeProps {
  readonly count: number;
  readonly label: string;
}

const HIGHEST_SHOWN_COUNT = 99;

export const CountBadge = (props: CountBadgeProps) => (
  <Show when={props.count > 0}>
    <span class={styles['badge']} title={`${props.count} ${props.label}`}>
      {props.count > HIGHEST_SHOWN_COUNT ? `${HIGHEST_SHOWN_COUNT}+` : props.count}
      <HiddenText> {props.label}</HiddenText>
    </span>
  </Show>
);
