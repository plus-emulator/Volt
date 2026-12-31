import { For } from 'solid-js';
import styles from './marked-text.module.css';
import type { MarkedRun } from './read-marked-text.ts';

interface MarkedTextProps {
  readonly runs: readonly MarkedRun[];
  readonly shownLength?: number;
}

export const MarkedText = (props: MarkedTextProps) => (
  <For each={props.runs}>
    {({ marks, start, text }) => {
      const shownCount = () => Math.max(0, (props.shownLength ?? Number.POSITIVE_INFINITY) - start);
      return (
        <span class={marks.map((mark) => styles[mark])}>
          {text.slice(0, shownCount())}
          <span class={styles['hidden']}>{text.slice(shownCount())}</span>
        </span>
      );
    }}
  </For>
);
