import { createMemo, createSignal, type Element as SolidElement, onCleanup, Show } from 'solid-js';
import { BuiltRows } from '../virtual-list/built-rows.tsx';
import { type GridCells, placeCells } from './place-cells.ts';
import styles from './virtual-grid.module.css';
import '../window-foundation.css';

interface VirtualGridProps<Entry> extends GridCells {
  readonly entries: readonly Entry[];
  readonly hasTableRows?: boolean;
  readonly children: (entry: () => Entry, position: number) => SolidElement;
}

interface GridEntryProps {
  readonly area: string;
  readonly position: number;
  readonly count: number;
  readonly isTableRow: boolean | undefined;
  readonly children: SolidElement;
}

const GridEntry = (props: GridEntryProps) => (
  <Show
    when={props.isTableRow}
    fallback={
      <li
        class={styles['entry']}
        aria-posinset={props.position + 1}
        aria-setsize={props.count}
        style={{ 'grid-area': props.area }}
      >
        {props.children}
      </li>
    }
  >
    <div class={styles['entry']} style={{ 'grid-area': props.area }}>
      {props.children}
    </div>
  </Show>
);

export const VirtualGrid = <Entry extends object>(props: VirtualGridProps<Entry>) => {
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const [scrollTop, setScrollTop] = createSignal(0);
  const entries = createMemo(() => props.entries);
  const { columnCount, describeArea, entriesInView, rowCount } = placeCells(props, size, scrollTop);
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setSize({ width: measured.contentRect.width, height: measured.contentRect.height });
  });
  onCleanup(() => observer.disconnect());

  return (
    <div
      ref={(viewport) => observer.observe(viewport)}
      class={styles['viewport']}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <BuiltRows
        class={styles['grid']}
        style={{
          'block-size': `${rowCount() * props.cellHeight}px`,
          'grid-auto-rows': `${props.cellHeight}px`,
          'grid-template-columns': props.cellWidth ? `repeat(${columnCount()}, ${props.cellWidth}px)` : '100%',
        }}
        rowsInView={entriesInView()}
        count={entries().length}
        hasTableRows={props.hasTableRows}
      >
        {(position) => (
          <GridEntry
            area={describeArea(position)}
            position={position}
            count={entries().length}
            isTableRow={props.hasTableRows}
          >
            <Show when={entries()[position]}>{(entry) => props.children(entry, position)}</Show>
          </GridEntry>
        )}
      </BuiltRows>
    </div>
  );
};
