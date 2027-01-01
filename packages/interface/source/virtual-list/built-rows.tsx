import {
  children,
  createMemo,
  createRenderEffect,
  createSignal,
  type Element as SolidElement,
  For,
  Show,
} from 'solid-js';
import { placeRows } from './place-rows.ts';

interface BuiltRowsProps {
  readonly class: string | undefined;
  readonly style: Readonly<Record<string, string>>;
  readonly rowsInView: readonly number[];
  readonly count: number;
  readonly hasTableRows?: boolean | undefined;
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
  const [list, setList] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  createRenderEffect(
    () => ({ shownList: list(), shownRows: rows.toArray() }),
    ({ shownList, shownRows }) => {
      if (shownList) placeRows(shownList, shownRows);
    },
  );
  const keepFocused = ({ target }: FocusEvent): void => {
    const place = [...(list()?.children ?? [])].findIndex((row) => target instanceof Node && row.contains(target));
    setFocusedRow(builtRows()[place]);
  };
  const release = ({ relatedTarget, target }: FocusEvent): void => {
    const hasWindowLostFocus = document.activeElement === target;
    const isInList = relatedTarget instanceof Node && list()?.contains(relatedTarget);
    if (!hasWindowLostFocus && !isInList) setFocusedRow(undefined);
  };
  return (
    <Show
      when={props.hasTableRows}
      fallback={
        <ul ref={setList} class={props.class} style={props.style} onFocusIn={keepFocused} onFocusOut={release} />
      }
    >
      <div ref={setList} class={props.class} style={props.style} onFocusIn={keepFocused} onFocusOut={release} />
    </Show>
  );
};
