import { isUprightPhone } from '../is-phone.ts';
import type { BubbleBox } from './stack-bubbles.ts';

const FARTHEST_NEIGHBOUR = 380;
const PULL = 60;
const PULL_ROUNDS = 10;
const PULL_SHARE = 0.9;
const SPEAKER_REACH = 15;
const PHONE_MARGIN = 4;
const LINE_START = 85;
const LINE_END = 190;

export interface Span {
  readonly start: number;
  readonly end: number;
}

type Extent = Pick<BubbleBox, 'start' | 'width'>;

const findCenter = ({ start, width }: Extent): number => start + width / 2;

const findPull = (center: number, neighbour: number): number => {
  const distance = Math.abs(neighbour - center);
  if (distance < 1 || distance > FARTHEST_NEIGHBOUR) return 0;
  return Math.sign(neighbour - center) * Math.min(distance, PULL / distance);
};

const keepWithin = (start: number, first: number, last: number): number => Math.max(first, Math.min(start, last));

export const placeNearNeighbours = (speakerCenter: number, width: number, neighbours: readonly BubbleBox[]): number => {
  const neighbourCenters = neighbours.map(findCenter);
  let center = speakerCenter;
  for (let round = 0; round < PULL_ROUNDS; round += 1) {
    const from = center;
    center += PULL_SHARE * neighbourCenters.reduce((sum, neighbour) => sum + findPull(from, neighbour), 0);
  }
  return keepWithin(center - width / 2, speakerCenter - width + SPEAKER_REACH, speakerCenter - SPEAKER_REACH);
};

export const keepInView = ({ start, width }: Extent, view: Span, isLineByLine: boolean): number => {
  if (isUprightPhone()) return keepWithin(start, view.start + PHONE_MARGIN, view.end - width - PHONE_MARGIN);
  return isLineByLine ? keepWithin(start, view.start + LINE_START, view.end - width - LINE_END) : start;
};
