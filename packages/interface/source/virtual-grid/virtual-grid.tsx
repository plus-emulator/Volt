import { createMemo, createSignal, type Element as SolidElement, onCleanup, Repeat, Show } from 'solid-js';
import styles from './virtual-grid.module.css';
import '../window-foundation.css';

interface VirtualGridProps<Entry> {
  readonly entries: readonly Entry[];
  readonly cellWidth?: number;
  readonly cellHeight: number;
  readonly cellGap?: number;
  readonly children: (entry: () => Entry, position: number) => SolidElement;
}

interface GridEntryProps {
  readonly position: number;
  readonly count: number;
  readonly children: SolidElement;
}

const GridEntry = (props: GridEntryProps) => (
  <li class={styles['entry']} aria-posinset={props.position + 1} aria-setsize={props.count}>
    {props.children}
  </li>
);

export const VirtualGrid = <Entry extends object>(props: VirtualGridProps<Entry>) => {
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const [scrollTop, setScrollTop] = createSignal(0);
  const entries = createMemo(() => props.entries);
  const columnCount = () =>
    props.cellWidth ? Math.max(1, Math.floor((size().width + (props.cellGap ?? 0)) / props.cellWidth)) : 1;
  const rowCount = () => Math.ceil(entries().length / columnCount());
  const shownRowCount = () => Math.ceil(size().height / props.cellHeight) + 2;
  const firstRow = () =>
    Math.max(0, Math.min(Math.floor(scrollTop() / props.cellHeight) - 1, rowCount() - shownRowCount()));
  const firstEntry = () => firstRow() * columnCount();
  const shownEntryCount = () => Math.min(entries().length - firstEntry(), shownRowCount() * columnCount());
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
      <ul
        class={styles['grid']}
        style={{
          'block-size': `${rowCount() * props.cellHeight}px`,
          'padding-block-start': `${firstRow() * props.cellHeight}px`,
          'grid-auto-rows': `${props.cellHeight}px`,
          'grid-template-columns': props.cellWidth ? `repeat(${columnCount()}, ${props.cellWidth}px)` : '100%',
        }}
      >
        <Repeat count={shownEntryCount()} from={firstEntry()}>
          {(position) => (
            <Show when={entries()[position]}>
              {(entry) => (
                <GridEntry position={position} count={entries().length}>
                  {props.children(entry, position)}
                </GridEntry>
              )}
            </Show>
          )}
        </Repeat>
      </ul>
    </div>
  );
};
