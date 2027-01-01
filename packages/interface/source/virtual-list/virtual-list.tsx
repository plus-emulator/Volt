import { createMemo, createSignal, type Element as SolidElement, Repeat } from 'solid-js';
import { followEnd, type ListLayout } from './follow-end.ts';
import { keepFirstRow } from './keep-first-row.ts';
import { measureRows } from './measure-rows.ts';
import { MeasuredRow } from './measured-row.tsx';
import styles from './virtual-list.module.css';
import '../window-foundation.css';

export interface VirtualListProps {
  readonly count: number;
  readonly firstPosition?: number;
  readonly likelyRowHeight: number | ((position: number) => number);
  readonly isFollowingEnd?: boolean;
  readonly isLastRowOwn?: boolean;
  readonly spaceAfter?: number;
  readonly keyOf?: (position: number) => unknown;
  readonly children: (position: number) => SolidElement;
}

const stackRows = (
  { count, likelyRowHeight }: Pick<VirtualListProps, 'count' | 'likelyRowHeight'>,
  rowHeights: ReadonlyMap<unknown, number>,
  keyOf: (position: number) => unknown,
): readonly number[] => {
  const findLikelyHeight = typeof likelyRowHeight === 'function' ? likelyRowHeight : () => likelyRowHeight;
  let bottom = 0;
  return Array.from({ length: count + 1 }, (_top, position) => {
    const top = bottom;
    bottom += rowHeights.get(keyOf(position)) ?? findLikelyHeight(position);
    return top;
  });
};

const findRowAt = (rowTops: readonly number[], count: number, top: number): number =>
  Math.max(
    0,
    rowTops.findLastIndex((rowTop, row) => row < count && rowTop <= top),
  );

export const VirtualList = (props: VirtualListProps) => {
  const keyOf = (position: number): unknown => (props.keyOf ? props.keyOf(position) : position);
  const { followRow, followViewport, rowHeights, viewportHeight } = measureRows({ count: () => props.count, keyOf });
  const [scrollTop, setScrollTop] = createSignal(0);
  const [viewport, setViewport] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });

  const rowTops = createMemo(() => stackRows(props, rowHeights(), keyOf));
  const findTop = (position: number): number => rowTops()[position] ?? 0;
  const findEnd = (): number => findTop(props.count) + (props.spaceAfter ?? 0);
  const findFirstRow = (top: number): number => findRowAt(rowTops(), props.count, top);
  const firstRow = () => findFirstRow(scrollTop());
  const endRow = () => {
    const end = rowTops().findIndex((top) => top >= scrollTop() + viewportHeight());
    return end === -1 ? props.count : end;
  };

  const findPosition = (key: unknown): number | undefined =>
    Array.from({ length: props.count }, (_key, position) => position).find((position) => keyOf(position) === key);
  const layout: ListLayout = { keyOf, findPosition, findTop, findEnd, rowTops, findFirstRow, viewportHeight, viewport };
  const rememberPlace = props.isFollowingEnd ? followEnd(props, layout) : keepFirstRow(props, layout);

  return (
    <div
      ref={(element) => {
        setViewport(element);
        followViewport(element);
      }}
      class={styles['viewport']}
      onScroll={({ currentTarget }) => {
        setScrollTop(currentTarget.scrollTop);
        rememberPlace(currentTarget.scrollTop);
      }}
    >
      <div style={{ 'block-size': `${findTop(firstRow())}px` }} />
      <Repeat count={endRow() - firstRow()} from={firstRow()}>
        {(position) => (
          <MeasuredRow rowKey={keyOf(position)} onMount={followRow}>
            {props.children(position)}
          </MeasuredRow>
        )}
      </Repeat>
      <div style={{ 'block-size': `${findEnd() - findTop(endRow())}px` }} />
    </div>
  );
};
