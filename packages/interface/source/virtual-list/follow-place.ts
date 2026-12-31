import { type Accessor, createEffect, onSettled } from 'solid-js';
import type { VirtualListProps } from './virtual-list.tsx';

interface ListLayout {
  readonly keyOf: (position: number) => unknown;
  readonly findTop: (position: number) => number;
  readonly findEnd: () => number;
  readonly rowTops: Accessor<readonly number[]>;
  readonly findFirstRow: (top: number) => number;
  readonly viewportHeight: Accessor<number>;
  readonly viewport: Accessor<HTMLElement | undefined>;
}

const END_TOLERANCE = 2;

export const followPlace = (
  props: Pick<VirtualListProps, 'count' | 'firstPosition' | 'isLastRowOwn'>,
  layout: ListLayout,
): ((top: number) => void) => {
  const { findEnd, findFirstRow, findTop, keyOf, viewport } = layout;
  const count = () => props.count;
  let anchor = { position: 0, key: keyOf(0), top: 0, offset: 0, isAtEnd: false };
  const rememberAnchor = (top: number): void => {
    const position = findFirstRow(top + Math.max(0, layout.viewportHeight() - 1));
    const isAtEnd = (anchor.isAtEnd && top >= anchor.top) || top + layout.viewportHeight() >= findEnd() - END_TOLERANCE;
    anchor = { position, key: keyOf(position), top, offset: top - findTop(position), isAtEnd };
  };
  const findAnchor = (): number => {
    const position = Array.from({ length: count() }, (_key, row) => row).find((row) => keyOf(row) === anchor.key);
    return position ?? anchor.position;
  };
  const end = (): void => viewport()?.scrollTo(0, findEnd());
  const keepAnchor = (tops: readonly number[], formerTops: readonly number[]): void => {
    if (keyOf(anchor.position) !== anchor.key) {
      viewport()?.scrollTo(0, findTop(findAnchor()) + anchor.offset);
      return;
    }
    const shift = (tops[anchor.position] ?? 0) - (formerTops[anchor.position] ?? 0);
    if (shift !== 0) viewport()?.scrollBy(0, shift);
  };

  onSettled(() => {
    if (props.firstPosition < count() - 1) {
      viewport()?.scrollTo(0, findTop(props.firstPosition));
      rememberAnchor(findTop(props.firstPosition));
      return;
    }
    anchor = { ...anchor, isAtEnd: true };
    end();
  });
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
  return rememberAnchor;
};
