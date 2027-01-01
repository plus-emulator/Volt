import { createSignal, onCleanup } from 'solid-js';
import { createSmoothScroll, type Distance } from '../create-smooth-scroll.ts';

export const createScrollView = () => {
  const [size, setSize] = createSignal({ width: 0, height: 0, fullWidth: 0, fullHeight: 0 });
  const [place, setPlace] = createSignal({ left: 0, top: 0 });
  const smoothScroll = createSmoothScroll();
  let field: HTMLElement | undefined;
  const readPlace = (): void => {
    if (field) setPlace({ left: field.scrollLeft, top: field.scrollTop });
  };
  const observer = new ResizeObserver(() => {
    if (!field) return;
    const { clientHeight, clientWidth, scrollHeight, scrollWidth } = field;
    setSize({ width: clientWidth, height: clientHeight, fullWidth: scrollWidth, fullHeight: scrollHeight });
    readPlace();
  });
  onCleanup(() => observer.disconnect());
  return {
    size,
    place,
    followScroll: (): void => {
      readPlace();
      smoothScroll.followMove();
    },
    jump: (goal: ScrollToOptions): void => {
      smoothScroll.rest();
      field?.scrollTo(goal);
    },
    glide: (distance: Distance): void => {
      if (field) smoothScroll.scroll(field, distance);
    },
    followField: (element: HTMLElement): void => {
      field = element;
      observer.observe(element);
    },
    followContent: (element: HTMLElement): void => observer.observe(element),
  };
};
