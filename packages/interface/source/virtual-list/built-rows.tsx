import { children, createMemo, createRenderEffect, createSignal, type Element as SolidElement, For } from 'solid-js';
import type { ListLayout } from './list-layout.ts';
import { MeasuredRow } from './measured-row.tsx';
import { placeRows } from './place-rows.ts';
import styles from './virtual-list.module.css';

interface BuiltRowsProps {
  readonly layout: ListLayout;
  readonly count: number;
  readonly scrollTop: number;
  readonly children: (position: number) => SolidElement;
  readonly onMount: (row: Element, rowKey: unknown) => () => void;
}

const NEIGHBOURS = [-1, 0, 1];

const addFocusedRow = (rows: readonly number[], focusedRow: number | undefined, count: number): readonly number[] => {
  if (focusedRow === undefined) return rows;
  const keptRows = NEIGHBOURS.map((step) => focusedRow + step).filter((row) => row >= 0 && row < count);
  return [...new Set([...keptRows, ...rows])].toSorted((one, other) => one - other);
};

export const BuiltRows = (props: BuiltRowsProps) => {
  const [focusedRow, setFocusedRow] = createSignal<number | undefined>();
  const builtRows = createMemo(() =>
    addFocusedRow(props.layout.findRowsInView(props.scrollTop), focusedRow(), props.count),
  );
  const findSpaceBefore = (position: number, place: number): number =>
    props.layout.findTop(position) - props.layout.findTop((builtRows()[place - 1] ?? -1) + 1);
  const rows = children(() => (
    <For each={builtRows()}>
      {(position, place) => (
        <MeasuredRow
          rowKey={props.layout.keyOf(position)}
          position={position}
          count={props.count}
          spaceBefore={findSpaceBefore(position, place())}
          onMount={props.onMount}
          onFocus={setFocusedRow}
        >
          {props.children(position)}
        </MeasuredRow>
      )}
    </For>
  ));
  let list: HTMLElement | undefined;
  createRenderEffect(
    () => rows.toArray(),
    (shownRows) => list && placeRows(list, shownRows),
  );
  return (
    <ul
      ref={(element) => {
        list = element;
      }}
      class={styles['list']}
      style={{ 'block-size': `${props.layout.findEnd()}px` }}
    />
  );
};
