const NARROWEST_LANE = 240;
const LARGEST_SIDESTEP = 30;
const GAP = 1;
const MOST_ROUNDS = 60;

export interface BubbleBox {
  readonly start: number;
  readonly width: number;
  readonly height: number;
  readonly rise: number;
  readonly isSilence?: boolean;
}

interface Region {
  readonly start: number;
  readonly end: number;
  readonly top: number;
  readonly bottom: number;
}

const describeBox = ({ height, rise, start, width }: BubbleBox): Region => ({
  start,
  end: start + width,
  top: -rise,
  bottom: height - rise,
});

const describeLane = (box: BubbleBox, isLineByLine: boolean): Region => {
  const region = describeBox(box);
  if (isLineByLine) {
    const bottom = box.isSilence ? region.bottom : region.top + box.height / 2;
    return { ...region, start: Number.NEGATIVE_INFINITY, end: Number.POSITIVE_INFINITY, bottom };
  }
  if (box.width >= NARROWEST_LANE) return region;
  const start = region.start - (NARROWEST_LANE - box.width) / 2;
  return { ...region, start, end: start + NARROWEST_LANE, bottom: region.top + box.height / 2 };
};

const isBeside = (first: Region, second: Region): boolean => first.start >= second.end || second.start >= first.end;

const isCovering = (first: Region, second: Region): boolean =>
  !isBeside(first, second) && first.top < second.bottom && second.top < first.bottom;

const isColliding = (first: BubbleBox, second: BubbleBox, isLineByLine: boolean): boolean =>
  isCovering(describeBox(first), describeBox(second)) ||
  isCovering(describeLane(first, isLineByLine), describeLane(second, isLineByLine));

const findSidestep = (left: BubbleBox, right: BubbleBox): number =>
  describeLane(left, false).end - describeLane(right, false).start;

const lift = (upper: BubbleBox, lower: BubbleBox, isLineByLine: boolean): BubbleBox => {
  const isStaggered = isLineByLine && !upper.isSilence && isBeside(describeBox(upper), describeBox(lower));
  return { ...upper, rise: lower.rise + (isStaggered ? upper.height / 2 : upper.height) + GAP };
};

const separate = (older: BubbleBox, newer: BubbleBox, isLineByLine: boolean): readonly [BubbleBox, BubbleBox] => {
  const isOlderLeft = older.start < newer.start;
  const sidestep = isOlderLeft ? findSidestep(older, newer) : findSidestep(newer, older);
  if (!isLineByLine && sidestep <= LARGEST_SIDESTEP) {
    const shift = (sidestep + GAP) / (isOlderLeft ? 2 : -2);
    return [
      { ...older, start: older.start - shift },
      { ...newer, start: newer.start + shift },
    ];
  }
  return [lift(older, newer, isLineByLine), newer];
};

const hasSeparated = (boxes: BubbleBox[], isLineByLine: boolean): boolean => {
  let hasCollided = false;
  for (let newerOrder = boxes.length - 1; newerOrder > 0; newerOrder -= 1) {
    for (let olderOrder = newerOrder - 1; olderOrder >= 0; olderOrder -= 1) {
      const older = boxes[olderOrder];
      const newer = boxes[newerOrder];
      if (!older || !newer || !isColliding(older, newer, isLineByLine)) continue;
      [boxes[olderOrder], boxes[newerOrder]] = separate(older, newer, isLineByLine);
      hasCollided = true;
    }
  }
  return hasCollided;
};

export const stackBubbles = (boxes: readonly BubbleBox[], isLineByLine: boolean): readonly BubbleBox[] => {
  const stackedBoxes = [...boxes];
  for (let round = 0; round < MOST_ROUNDS; round += 1) {
    if (!hasSeparated(stackedBoxes, isLineByLine)) break;
  }
  return stackedBoxes;
};
