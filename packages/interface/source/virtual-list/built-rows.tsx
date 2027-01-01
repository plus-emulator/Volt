import { children, createMemo, createRenderEffect, createSignal, type Element as SolidElement, For } from 'solid-js';
import { placeRows } from './place-rows.ts';

interface BuiltRowsProps {
  readonly class: string | undefined;
  readonly style: Readonly<Record<string, string>>;
  readonly rowsInView: readonly number[];
  readonly count: number;
  readonly children: (position: number, findPrevious: () => number | undefined) => SolidElement;
}

const NEIGHBOURS = [-1, 0, 1];

const addFocusedRow = (rows: readonly number[], focusedRow: number | undefined, count: number): readonly number[] => {
  if (focusedRow === undefined) return rows;
  const keptRows = NEIGHBOURS.map((step) => focusedRow + step).filter((row) => row >= 0 && row < count);
  return [...new Set([...keptRows, ...rows])].toSorted((one, other) => one - other);
};

export const BuiltRows = (props: BuiltRowsProps) => {
  const [focusedRow, setFocusedRow] = createSignal<number | undefined>();
  const builtRows = createMemo(() => addFocusedRow(props.rowsInView, focusedRow(), props.count));
  const rows = children(() => (
    <For each={builtRows()}>{(position, place) => props.children(position, () => builtRows()[place() - 1])}</For>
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
      class={props.class}
      style={props.style}
      onFocusIn={({ currentTarget, target }) => {
        const place = [...currentTarget.children].findIndex((row) => row.contains(target));
        setFocusedRow(builtRows()[place]);
      }}
    />
  );
};
