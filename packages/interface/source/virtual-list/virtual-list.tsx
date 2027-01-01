import { createSignal, type Element as SolidElement } from 'solid-js';
import { BuiltRows } from './built-rows.tsx';
import { followEnd } from './follow-end.ts';
import { keepFirstRow } from './keep-first-row.ts';
import { layOutRows } from './list-layout.ts';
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

export const VirtualList = (props: VirtualListProps) => {
  const keyOf = (position: number): unknown => (props.keyOf ? props.keyOf(position) : position);
  const { followRow, followViewport, rowHeights, viewportHeight } = measureRows({ count: () => props.count, keyOf });
  const [scrollTop, setScrollTop] = createSignal(0);
  const [viewport, setViewport] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const layout = layOutRows(props, { keyOf, rowHeights, viewport, viewportHeight });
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
      <BuiltRows
        class={styles['list']}
        style={{ 'block-size': `${layout.findEnd()}px` }}
        rowsInView={layout.findRowsInView(scrollTop())}
        count={props.count}
      >
        {(position, findPrevious) => (
          <MeasuredRow
            rowKey={keyOf(position)}
            position={position}
            count={props.count}
            spaceBefore={layout.findTop(position) - layout.findTop((findPrevious() ?? -1) + 1)}
            onMount={followRow}
          >
            {props.children(position)}
          </MeasuredRow>
        )}
      </BuiltRows>
    </div>
  );
};
