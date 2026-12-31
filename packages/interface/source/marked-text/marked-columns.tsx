import { createMemo, For, Show } from 'solid-js';
import { MarkedText } from './marked-text.tsx';
import styles from './marked-text.module.css';
import type { MarkedRun } from './read-marked-text.ts';
import { hasColumns, splitColumns } from './split-columns.ts';

interface MarkedColumnsProps {
  readonly runs: readonly MarkedRun[];
  readonly shownLength: number;
}

export const MarkedColumns = (props: MarkedColumnsProps) => {
  const lines = createMemo(() => splitColumns(props.runs));
  const countTabs = () => Math.max(...lines().map((cells) => cells.length - 1));
  return (
    <Show when={hasColumns(props.runs)} fallback={<MarkedText runs={props.runs} shownLength={props.shownLength} />}>
      <span class={styles['columns']} style={{ '--tabs': countTabs() }}>
        <For each={lines()}>
          {(cells) => (
            <For each={cells}>
              {(runs, column) => (
                <span
                  class={styles['cell']}
                  style={{ 'grid-column': `${column() + 1} / ${column() === cells.length - 1 ? -1 : 'auto'}` }}
                >
                  <MarkedText runs={runs} shownLength={props.shownLength} />
                </span>
              )}
            </For>
          )}
        </For>
      </span>
    </Show>
  );
};
