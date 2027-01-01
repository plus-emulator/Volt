import { type Accessor, createMemo, createSignal, type Element as SolidElement, onCleanup, Show } from 'solid-js';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import {
  countColumns,
  type GroupReader,
  type GroupSizes,
  listGroupedRows,
  measureGroupedRow,
} from './list-grouped-rows.ts';

interface GroupedRowsProps<Group, Entry> extends GroupReader<Group, Entry> {
  readonly groups: readonly Group[];
  readonly sizes: GroupSizes;
  readonly styles: Readonly<Record<string, string>>;
  readonly heading: (group: Accessor<Group>) => SolidElement;
  readonly children: (entries: Accessor<readonly Entry[]>) => SolidElement;
}

const SCROLLBAR_WIDTH = matchMedia('(pointer: coarse)').matches ? 0 : 9;

export const GroupedRows = <Group, Entry>(props: GroupedRowsProps<Group, Entry>) => {
  const [columnCount, setColumnCount] = createSignal(0);
  const rows = createMemo(() => (columnCount() > 0 ? listGroupedRows(props.groups, columnCount(), props) : []));
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setColumnCount(countColumns(measured.contentRect.width - SCROLLBAR_WIDTH, props.sizes));
  });
  onCleanup(() => observer.disconnect());
  const measureRow = (position: number): number => {
    const row = rows()[position];
    return row ? measureGroupedRow(row, props.sizes) : 0;
  };
  return (
    <div ref={(list) => observer.observe(list)} class={[props.styles['rows'], scrollStyles['thin']]}>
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
                    props.styles['row'],
                    row().isLater && props.styles['later'],
                    row().isFirst && props.styles['first'],
                    row().isLast && props.styles['last'],
                  ]}
                >
                  <Show when={row().isFirst}>{props.heading(() => row().group)}</Show>
                  {props.children(() => row().entries)}
                </div>
              )}
            </Show>
          )}
        </VirtualList>
      </Show>
    </div>
  );
};
