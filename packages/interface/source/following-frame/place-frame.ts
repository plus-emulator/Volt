import type { ScreenPoint } from '../room-view.ts';

export interface FrameSize {
  readonly width: number;
  readonly height: number;
  readonly areaWidth: number;
  readonly areaHeight: number;
  readonly cards: readonly Space[];
}

export type FramePlacer = (head: ScreenPoint, size: FrameSize) => ScreenPoint;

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

const keepAcross = (x: number, { areaWidth, width }: FrameSize): number =>
  keepBetween(width / 2, x, areaWidth - width / 2);

const measureCards = (area: Element): readonly Space[] => {
  const origin = area.getBoundingClientRect();
  return [...area.querySelectorAll('[data-keep-clear]')]
    .map((element) => element.getBoundingClientRect())
    .filter(({ height, width }) => width > 0 && height > 0)
    .map(({ bottom, left, right, top }) => ({
      left: left - origin.left,
      right: right - origin.left,
      top: top - origin.top,
      bottom: bottom - origin.top,
    }));
};

export const measureFrame = (frame: HTMLElement, isClearOfCards: boolean): FrameSize => {
  const area = frame.offsetParent;
  return {
    width: frame.offsetWidth,
    height: frame.offsetHeight,
    areaWidth: area?.clientWidth ?? 0,
    areaHeight: area?.clientHeight ?? 0,
    cards: area && isClearOfCards ? measureCards(area) : [],
  };
};

const isOverCard = ({ x, y }: ScreenPoint, { height, width }: FrameSize, card: Space): boolean =>
  x + width / 2 > card.left && x - width / 2 < card.right && y > card.top && y - height < card.bottom;

export const placeOnHead: FramePlacer = (head) => head;

export const placeInView: FramePlacer = ({ x, y }, size) => ({
  x: keepAcross(x, size),
  y: Math.max(size.height, y),
});

export const placeOnScreen: FramePlacer = (head, size) => ({
  x: keepAcross(head.x, size),
  y: keepBetween(size.height, head.y, size.areaHeight),
});

const placeBesideAvatar: FramePlacer = (head, size) => {
  const { height, width } = size;
  const lowestEdge = size.areaHeight - TOOLBAR_HEIGHT;
  if (head.y >= height) return { x: keepAcross(head.x, size), y: Math.min(head.y, lowestEdge) };
  const distance = width / 2 + HALF_AVATAR_WIDTH;
  const hasSpaceOnLeft = head.x >= distance + width / 2;
  return {
    x: keepAcross(hasSpaceOnLeft ? head.x - distance : head.x + distance, size),
    y: keepBetween(0, height, lowestEdge),
  };
};

export const placeAroundAvatar: FramePlacer = (head, size) => {
  const point = placeBesideAvatar(head, size);
  const { cards, height, width } = size;
  const isClear = (place: ScreenPoint): boolean =>
    place.x >= width / 2 && cards.every((card) => !isOverCard(place, size, card));
  const highestTop = Math.min(...cards.map(({ top }) => top));
  const places = [
    point,
    ...cards.map(({ left }) => ({ x: left - CARD_GAP - width / 2, y: point.y })),
    { x: point.x, y: Math.max(height, highestTop - CARD_GAP) },
  ];
  return places.find(isClear) ?? point;
};
