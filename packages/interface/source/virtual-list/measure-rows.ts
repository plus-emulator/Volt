import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface RowMeasurements {
  readonly rowHeights: Accessor<ReadonlyMap<number, number>>;
  readonly viewportHeight: Accessor<number>;
  readonly followViewport: (viewport: Element) => void;
  readonly followRow: (row: Element, position: number) => () => void;
}

export const measureRows = (): RowMeasurements => {
  const [viewportHeight, setViewportHeight] = createSignal(0);
  const [rowHeights, setRowHeights] = createSignal<ReadonlyMap<number, number>>(new Map());
  const positionsByRow = new Map<Element, number>();

  const observer = new ResizeObserver((entries) => {
    const measuredRows = entries.flatMap(({ contentRect, target }) => {
      const position = positionsByRow.get(target);
      if (position === undefined) setViewportHeight(contentRect.height);
      return position === undefined || contentRect.height === 0 ? [] : [[position, contentRect.height] as const];
    });
    if (measuredRows.length > 0) setRowHeights((heights) => new Map([...heights, ...measuredRows]));
  });
  onCleanup(() => observer.disconnect());

  return {
    rowHeights,
    viewportHeight,
    followViewport: (viewport) => observer.observe(viewport),
    followRow: (row, position) => {
      positionsByRow.set(row, position);
      observer.observe(row);
      return () => {
        observer.unobserve(row);
        positionsByRow.delete(row);
      };
    },
  };
};
