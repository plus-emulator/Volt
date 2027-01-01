import { type Accessor, createSignal, onCleanup, untrack } from 'solid-js';

interface TierScroll {
  readonly firstShown: Accessor<number>;
  readonly shownCount: Accessor<number>;
  readonly attach: (scroller: HTMLElement) => void;
  readonly follow: () => void;
  readonly turnPage: (direction: number) => void;
}

const MOST_COLUMNS = 5;

export const createTierScroll = (countTiers: () => number, findStart: (shownCount: number) => number): TierScroll => {
  const [firstShown, setFirstShown] = createSignal(untrack(() => findStart(MOST_COLUMNS)));
  const [shownCount, setShownCount] = createSignal(0);
  let scroller: HTMLElement | undefined;
  let columnWidth = 1;

  const measure = (): void => {
    if (!scroller?.clientWidth) return;
    columnWidth = scroller.scrollWidth / untrack(countTiers);
    const count = Math.round(scroller.clientWidth / columnWidth);
    const first = untrack(() => (shownCount() === 0 ? findStart(count) : firstShown()));
    setShownCount(count);
    setFirstShown(first);
    scroller.scrollLeft = first * columnWidth;
  };
  const observer = new ResizeObserver(measure);
  onCleanup(() => observer.disconnect());

  return {
    firstShown,
    shownCount,
    attach: (element) => {
      scroller = element;
      observer.observe(element);
    },
    follow: () => {
      if (scroller) setFirstShown(Math.round(scroller.scrollLeft / columnWidth));
    },
    turnPage: (direction) => {
      scroller?.scrollBy({ left: direction * (untrack(shownCount) - 1) * columnWidth, behavior: 'smooth' });
    },
  };
};
