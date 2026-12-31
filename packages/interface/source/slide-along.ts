import { flush } from 'solid-js';
import { isPageStill } from './is-page-still.ts';

const SLIDE_MILLISECONDS = 140;
const SLOWING = 'cubic-bezier(0.33, 1, 0.67, 1)';

export const slideAlong = (bar: Element, change: () => void): void => {
  const findPlaces = () =>
    new Map(
      [...bar.querySelectorAll('button, hr')]
        .filter((part) => part.checkVisibility())
        .map((part) => [part, part.getBoundingClientRect().x]),
    );
  const before = findPlaces();
  flush(change);
  if (isPageStill()) return;
  for (const [part, place] of findPlaces()) {
    const start = before.get(part);
    if (start === place) continue;
    const from = start === undefined ? { opacity: 0 } : { translate: `${start - place}px` };
    part.animate([from, {}], { duration: SLIDE_MILLISECONDS, easing: SLOWING });
  }
};
