import { createEffect, onSettled } from 'solid-js';
import type { ListLayout } from './list-layout.ts';
import type { VirtualListProps } from './virtual-list.tsx';

const END_TOLERANCE = 2;

export const followEnd = (
  props: Pick<VirtualListProps, 'count' | 'isLastRowOwn'>,
  layout: ListLayout,
): ((top: number) => void) => {
  const { findEnd, findFirstRow, findPosition, findTop, keyOf, viewport } = layout;
  const count = () => props.count;
  let anchor = { position: 0, key: keyOf(0), top: 0, offset: 0, isAtEnd: true };
  const rememberAnchor = (top: number): void => {
    const position = findFirstRow(top + Math.max(0, layout.viewportHeight() - 1));
    const isAtEnd = (anchor.isAtEnd && top >= anchor.top) || top + layout.viewportHeight() >= findEnd() - END_TOLERANCE;
    anchor = { position, key: keyOf(position), top, offset: top - findTop(position), isAtEnd };
  };
  const end = (): void => {
    viewport()?.scrollTo(0, findEnd());
  };
  const keepAnchor = (tops: readonly number[], formerTops: readonly number[]): void => {
    if (keyOf(anchor.position) !== anchor.key) {
      viewport()?.scrollTo(0, findTop(findPosition(anchor)) + anchor.offset);
      return;
    }
    const shift = (tops[anchor.position] ?? 0) - (formerTops[anchor.position] ?? 0);
    if (shift !== 0) viewport()?.scrollBy(0, shift);
  };

  onSettled(end);
  createEffect(
    () => ({ lastKey: keyOf(count() - 1), tops: layout.rowTops() }),
    ({ lastKey, tops }, before) => {
      const isOwnReply = before !== undefined && lastKey !== before.lastKey && props.isLastRowOwn;
      if (isOwnReply) anchor = { ...anchor, isAtEnd: true };
      if (anchor.isAtEnd) {
        end();
        return;
      }
      keepAnchor(tops, before?.tops ?? tops);
    },
  );
  createEffect(layout.viewportHeight, (height, formerHeight = 0) => {
    if (anchor.isAtEnd && height > formerHeight) end();
  });
  return rememberAnchor;
};
