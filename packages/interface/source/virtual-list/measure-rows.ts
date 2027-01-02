import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface RowMeasurements {
  readonly rowHeights: Accessor<ReadonlyMap<unknown, number>>;
  readonly viewportHeight: Accessor<number>;
  readonly followViewport: (viewport: Element) => void;
  readonly followRow: (row: Element, rowKey: unknown) => () => void;
}

interface ListedRows {
  readonly count: () => number;
  readonly keyOf: (position: number) => unknown;
}

const keepListed = (
  heights: ReadonlyMap<unknown, number>,
  { count, keyOf }: ListedRows,
): ReadonlyMap<unknown, number> => {
  if (heights.size <= 2 * count()) return heights;
  const listedKeys = new Set(Array.from({ length: count() }, (_key, position) => keyOf(position)));
  return new Map([...heights].filter(([key]) => listedKeys.has(key)));
};

export const measureRows = (rows: ListedRows): RowMeasurements => {
  const [viewportHeight, setViewportHeight] = createSignal(0);
  const [rowHeights, setRowHeights] = createSignal<ReadonlyMap<unknown, number>>(new Map());
  const keysByRow = new Map<Element, unknown>();

  const observer = new ResizeObserver((entries) => {
    const measuredRows = entries.flatMap(({ contentRect, target }) => {
      if (!keysByRow.has(target)) setViewportHeight(contentRect.height);
      return !keysByRow.has(target) || contentRect.height === 0
        ? []
        : [[keysByRow.get(target), contentRect.height] as const];
    });
    setRowHeights((heights) => {
      const changedRows = measuredRows.filter(([rowKey, height]) => heights.get(rowKey) !== height);
      return changedRows.length === 0 ? heights : keepListed(new Map([...heights, ...changedRows]), rows);
    });
  });
  onCleanup(() => observer.disconnect());

  return {
    rowHeights,
    viewportHeight,
    followViewport: (viewport) => observer.observe(viewport),
    followRow: (row, rowKey) => {
      keysByRow.set(row, rowKey);
      observer.observe(row);
      return () => {
        observer.unobserve(row);
        keysByRow.delete(row);
      };
    },
  };
};
