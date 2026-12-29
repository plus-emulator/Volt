import { createEffect, createMemo, createSignal, type Element as SolidElement, onSettled, Repeat } from 'solid-js';
import { measureRows } from './measure-rows.ts';
import { MeasuredRow } from './measured-row.tsx';
import styles from './virtual-list.module.css';

interface VirtualListProps {
  readonly count: number;
  readonly firstPosition: number;
  readonly likelyRowHeight: number;
  readonly children: (position: number) => SolidElement;
}

const stackRows = (
  { count, likelyRowHeight }: Pick<VirtualListProps, 'count' | 'likelyRowHeight'>,
  rowHeights: ReadonlyMap<number, number>,
): readonly number[] => {
  let bottom = 0;
  return Array.from({ length: count + 1 }, (_top, position) => {
    const top = bottom;
    bottom += rowHeights.get(position) ?? likelyRowHeight;
    return top;
  });
};

export const VirtualList = (props: VirtualListProps) => {
  const { followRow, followViewport, rowHeights, viewportHeight } = measureRows();
  const [scrollTop, setScrollTop] = createSignal(0);
  const [viewport, setViewport] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });

  const rowTops = createMemo(() => stackRows(props, rowHeights()));
  const findTop = (position: number): number => rowTops()[position] ?? 0;
  const firstRow = () =>
    Math.max(
      0,
      rowTops().findLastIndex((top, row) => row < props.count && top <= scrollTop()),
    );
  const endRow = () => {
    const end = rowTops().findIndex((top) => top >= scrollTop() + viewportHeight());
    return end === -1 ? props.count : end;
  };

  const scrollToEnd = (): void => viewport()?.scrollTo(0, viewport()?.scrollHeight ?? 0);

  onSettled(() => {
    const element = viewport();
    if (!element) return;
    followViewport(element);
    element.scrollTo(0, findTop(props.firstPosition));
  });
  createEffect(
    () => props.count,
    (count, countBefore) => {
      if (countBefore === undefined || count <= countBefore) return;
      scrollToEnd();
      requestAnimationFrame(scrollToEnd);
    },
  );

  return (
    <div ref={setViewport} class={styles['viewport']} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
      <div class={styles['space']} style={{ 'block-size': `${findTop(firstRow())}px` }} />
      <Repeat count={endRow() - firstRow()} from={firstRow()}>
        {(position) => (
          <MeasuredRow position={position} onMount={followRow}>
            {props.children(position)}
          </MeasuredRow>
        )}
      </Repeat>
      <div class={styles['space']} style={{ 'block-size': `${findTop(props.count) - findTop(endRow())}px` }} />
    </div>
  );
};
