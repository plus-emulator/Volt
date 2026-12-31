import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import type { HabbiconGroup } from './create-habbicon-book.ts';
import { type HabbiconChoice, HabbiconGrid } from './habbicon-grid.tsx';
import { countColumns, listTrayRows, measureTrayRow } from './list-tray-rows.ts';
import styles from './tray-rows.module.css';

interface TrayRowsProps {
  readonly shownGroups: readonly HabbiconGroup[];
  readonly choice: HabbiconChoice;
}

const SCROLLBAR_WIDTH = matchMedia('(pointer: coarse)').matches ? 0 : 9;

export const TrayRows = (props: TrayRowsProps) => {
  const [columnCount, setColumnCount] = createSignal(0);
  const rows = createMemo(() => (columnCount() > 0 ? listTrayRows(props.shownGroups, columnCount()) : []));
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setColumnCount(countColumns(measured.contentRect.width - SCROLLBAR_WIDTH));
  });
  onCleanup(() => observer.disconnect());
  const measureRow = (position: number): number => {
    const row = rows()[position];
    return row ? measureTrayRow(row) : 0;
  };
  return (
    <div ref={(tray) => observer.observe(tray)} class={[styles['rows'], scrollStyles['thin']]}>
      <Show when={rows().length > 0}>
        <VirtualList
          count={rows().length}
          firstPosition={0}
          likelyRowHeight={measureRow}
          isLastRowOwn={false}
          keyOf={(position) => rows()[position]?.key}
        >
          {(position) => (
            <Show when={rows()[position]}>
              {(row) => (
                <div
                  class={[
                    styles['row'],
                    row().isLater && styles['later'],
                    row().isFirst && styles['first'],
                    row().isLast && styles['last'],
                  ]}
                >
                  <Show when={row().isFirst}>
                    <b>{row().title}</b>
                  </Show>
                  <HabbiconGrid habbicons={row().habbicons} choice={props.choice} />
                </div>
              )}
            </Show>
          )}
        </VirtualList>
      </Show>
    </div>
  );
};
