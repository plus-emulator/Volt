import type { ScreenPoint } from '../room-view.ts';

export type FramePlacer = (head: ScreenPoint, frame: HTMLElement) => ScreenPoint;

const HALF_AVATAR_WIDTH = 32;
const TOOLBAR_HEIGHT = 48;
const CARD_GAP = 6;

interface Space {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const keepBetween = (lowest: number, value: number, highest: number): number =>
  Math.max(lowest, Math.min(highest, value));

const findLowestEdge = (frame: HTMLElement): number => (frame.offsetParent?.clientHeight ?? 0) - TOOLBAR_HEIGHT;

const keepAcross = (x: number, frame: HTMLElement): number => {
  const halfWidth = frame.offsetWidth / 2;
  return keepBetween(halfWidth, x, (frame.offsetParent?.clientWidth ?? 0) - halfWidth);
};

const findCards = (frame: HTMLElement): readonly Space[] => {
  const parent = frame.offsetParent;
  if (!parent) return [];
  const origin = parent.getBoundingClientRect();
  return [...parent.querySelectorAll('[data-keep-clear]')]
    .map((element) => element.getBoundingClientRect())
    .filter(({ height, width }) => width > 0 && height > 0)
    .map(({ bottom, left, right, top }) => ({
      left: left - origin.left,
      right: right - origin.left,
      top: top - origin.top,
      bottom: bottom - origin.top,
    }));
};

const isOverCard = ({ x, y }: ScreenPoint, frame: HTMLElement, card: Space): boolean =>
  x + frame.offsetWidth / 2 > card.left &&
  x - frame.offsetWidth / 2 < card.right &&
  y > card.top &&
  y - frame.offsetHeight < card.bottom;

export const placeOnHead: FramePlacer = (head) => head;

export const placeInView: FramePlacer = ({ x, y }, frame) => ({
  x: keepAcross(x, frame),
  y: Math.max(frame.offsetHeight, y),
});

const placeBesideAvatar: FramePlacer = (head, frame) => {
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

export const placeAroundAvatar: FramePlacer = (head, frame) => {
  const point = placeBesideAvatar(head, frame);
  const cards = findCards(frame);
  const isClear = (place: ScreenPoint): boolean =>
    place.x >= frame.offsetWidth / 2 && cards.every((card) => !isOverCard(place, frame, card));
  const highestTop = Math.min(...cards.map(({ top }) => top));
  const places = [
    point,
    ...cards.map(({ left }) => ({ x: left - CARD_GAP - frame.offsetWidth / 2, y: point.y })),
    { x: point.x, y: Math.max(frame.offsetHeight, highestTop - CARD_GAP) },
  ];
  return places.find(isClear) ?? point;
};
