import type { ScreenPoint } from '../room-view.ts';

export type FramePlacer = (head: ScreenPoint, frame: HTMLElement) => ScreenPoint;

const HALF_AVATAR_WIDTH = 32;
const TOOLBAR_HEIGHT = 48;

const keepBetween = (lowest: number, value: number, highest: number): number =>
  Math.max(lowest, Math.min(highest, value));

const findLowestEdge = (frame: HTMLElement): number => (frame.offsetParent?.clientHeight ?? 0) - TOOLBAR_HEIGHT;

const keepAcross = (x: number, frame: HTMLElement): number => {
  const halfWidth = frame.offsetWidth / 2;
  return keepBetween(halfWidth, x, (frame.offsetParent?.clientWidth ?? 0) - halfWidth);
};

export const placeOnHead: FramePlacer = (head) => head;

export const placeInView: FramePlacer = ({ x, y }, frame) => ({
  x: keepAcross(x, frame),
  y: Math.max(frame.offsetHeight, y),
});

export const placeAroundAvatar: FramePlacer = (head, frame) => {
  const { offsetHeight, offsetWidth } = frame;
  const lowestEdge = findLowestEdge(frame);
  if (head.y >= offsetHeight) return { x: keepAcross(head.x, frame), y: Math.min(head.y, lowestEdge) };
  const distance = offsetWidth / 2 + HALF_AVATAR_WIDTH;
  const hasSpaceOnLeft = head.x >= distance + offsetWidth / 2;
  return {
    x: keepAcross(hasSpaceOnLeft ? head.x - distance : head.x + distance, frame),
    y: keepBetween(0, offsetHeight, lowestEdge),
  };
};
