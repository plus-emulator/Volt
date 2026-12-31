import { type Element as SolidElement, Show } from 'solid-js';
import styles from './text-fields.module.css';

interface LimitedFieldProps {
  readonly length: number;
  readonly longest: number;
  readonly children: SolidElement;
}

const SHORTEST_COUNTED = 10;

const isNearLimit = (length: number, longest: number): boolean =>
  longest > SHORTEST_COUNTED && length > longest - Math.min(30, Math.max(6, Math.trunc(longest / 5)));

export const LimitedField = (props: LimitedFieldProps) => (
  <div class={styles['limited']}>
    {props.children}
    <Show when={isNearLimit(props.length, props.longest)}>
      <span class={styles['limit']}>{`${props.length}/${props.longest}`}</span>
    </Show>
  </div>
);
