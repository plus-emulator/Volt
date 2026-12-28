const NARROWEST_LANE = 240;

export interface BubbleSize {
  readonly width: number;
  readonly height: number;
}

export interface BubbleBox extends BubbleSize {
  readonly center: number;
  readonly rise: number;
}

const findLaneWidth = ({ width }: BubbleBox): number => Math.max(NARROWEST_LANE, width);

const isCovering = (first: BubbleBox, second: BubbleBox): boolean =>
  Math.abs(first.center - second.center) < (findLaneWidth(first) + findLaneWidth(second)) / 2 &&
  first.rise > second.rise - second.height &&
  second.rise > first.rise - first.height;

const findFreeRise = (box: BubbleBox, newerBoxes: readonly BubbleBox[]): number => {
  let { rise } = box;
  for (const newer of newerBoxes.toSorted((first, second) => first.rise - second.rise)) {
    if (isCovering({ ...box, rise }, newer)) rise = newer.rise + box.height;
  }
  return rise;
};

export const stackBubbles = (boxes: readonly BubbleBox[]): readonly BubbleBox[] => {
  const stackedBoxes: BubbleBox[] = [];
  for (const box of boxes.toReversed()) stackedBoxes.push({ ...box, rise: findFreeRise(box, stackedBoxes) });
  return stackedBoxes.toReversed();
};
