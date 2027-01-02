import { Show } from 'solid-js';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import styles from './count-badge.module.css';

interface CountBadgeProps {
  readonly count: number;
  readonly label: string;
}

export const CountBadge = (props: CountBadgeProps) => (
  <Show when={props.count > 0}>
    <span class={styles['badge']} data-part="count" title={`${props.count} ${props.label}`}>
      {props.count}
      <HiddenText> {props.label}</HiddenText>
    </span>
  </Show>
);
