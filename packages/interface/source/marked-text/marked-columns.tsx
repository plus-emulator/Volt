import { createMemo, For, Show } from 'solid-js';
import { MarkedText } from './marked-text.tsx';
import styles from './marked-text.module.css';
import type { MarkedRun } from './read-marked-text.ts';
import { countTabs, hasColumns, placeCell, splitColumns } from './split-columns.ts';

interface MarkedColumnsProps {
  readonly runs: readonly MarkedRun[];
  readonly shownLength: number;
}

export const MarkedColumns = (props: MarkedColumnsProps) => {
  const lines = createMemo(() => splitColumns(props.runs));
  return (
    <Show when={hasColumns(props.runs)} fallback={<MarkedText runs={props.runs} shownLength={props.shownLength} />}>
      <span class={styles['columns']} style={{ '--tabs': countTabs(lines()) }}>
        <For each={lines()}>
          {(cells) => (
            <For each={cells}>
              {(runs, column) => (
                <span class={styles['cell']} style={{ 'grid-column': placeCell(column(), cells) }}>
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
