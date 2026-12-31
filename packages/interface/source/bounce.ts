import { isPageStill } from './is-page-still.ts';

const FALL = 'cubic-bezier(0.33, 0, 0.67, 0.33)';
const RISE = 'cubic-bezier(0.33, 0.67, 0.67, 1)';

const HEIGHTS = [
  { offset: 0, height: 1, easing: FALL },
  { offset: 0.364, height: 0, easing: RISE },
  { offset: 0.545, height: 0.25, easing: FALL },
  { offset: 0.727, height: 0, easing: RISE },
  { offset: 0.818, height: 0.0625, easing: FALL },
  { offset: 0.909, height: 0, easing: RISE },
  { offset: 0.955, height: 0.0156, easing: FALL },
  { offset: 1, height: 0, easing: FALL },
];

export const bounce = (element: Element, pixels: number, timing: number | KeyframeAnimationOptions): void => {
  if (isPageStill()) return;
  element.animate(
    HEIGHTS.map(({ easing, height, offset }) => ({ offset, easing, translate: `0 ${-height * pixels}px` })),
    timing,
  );
};
