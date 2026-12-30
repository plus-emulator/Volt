const NARROWEST_LANE = 240;
const FULL_LANE = Number.POSITIVE_INFINITY;
const OVERLAP = 2;

export interface BubbleSize {
  readonly width: number;
  readonly height: number;
}

export interface BubbleBox extends BubbleSize {
  readonly center: number;
  readonly pointerShift: number;
  readonly rise: number;
}

const isCovering = (first: BubbleBox, second: BubbleBox, narrowestLane: number): boolean =>
  Math.abs(first.center - second.center) <
    (Math.max(narrowestLane, first.width) + Math.max(narrowestLane, second.width)) / 2 &&
  first.rise > second.rise - second.height + OVERLAP &&
  second.rise > first.rise - first.height + OVERLAP;

const findFreeRise = (box: BubbleBox, newerBoxes: readonly BubbleBox[], narrowestLane: number): number => {
  let { rise } = box;
  for (const newer of newerBoxes.toSorted((first, second) => first.rise - second.rise)) {
    if (isCovering({ ...box, rise }, newer, narrowestLane)) rise = newer.rise + box.height - OVERLAP;
  }
  return rise;
};

export const stackBubbles = (boxes: readonly BubbleBox[], isLineByLine: boolean): readonly BubbleBox[] => {
  const narrowestLane = isLineByLine ? FULL_LANE : NARROWEST_LANE;
  const stackedBoxes: BubbleBox[] = [];
  for (const box of boxes.toReversed()) {
    stackedBoxes.push({ ...box, rise: findFreeRise(box, stackedBoxes, narrowestLane) });
  }
  return stackedBoxes.toReversed();
};
