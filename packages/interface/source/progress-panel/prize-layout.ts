import type { TrackReward } from '@volt/world';

const PRIZE_WIDTH = 80;
const PRIZE_SPACING = 15;
const PRIZE_AREA_WIDTH = 598;
const FIRST_PLACE = PRIZE_WIDTH / 2 + PRIZE_SPACING;
const NEARLY = 0.0001;
const DOUBLINGS = 32;
const HALVINGS = 24;

export interface PrizeLayout {
  readonly pageCount: number;
  readonly pagePoints: number;
  readonly scale: number;
  readonly start: number;
}

const findSmallestGap = (rewards: readonly TrackReward[], isPremium: boolean): number => {
  let previous = -1;
  let smallest = 0;
  for (const reward of rewards.filter((listed) => listed.isPremium === isPremium)) {
    const gap = reward.requiredPoints - previous;
    if (previous !== -1 && gap > 0 && (smallest === 0 || gap < smallest)) smallest = gap;
    previous = reward.requiredPoints;
  }
  return smallest;
};

const findStepPoints = (rewards: readonly TrackReward[], most: number): number => {
  const free = findSmallestGap(rewards, false);
  const premium = findSmallestGap(rewards, true);
  const step = free <= 0 || premium <= 0 ? Math.max(free, premium) : Math.min(free, premium);
  return step > 0 ? step : Math.max(1, most);
};

const findPageIndex = (points: number, pagePoints: number): number =>
  points <= 0 ? 0 : Math.max(0, Math.ceil((points - NEARLY) / pagePoints) - 1);

export const layOutPrizes = (rewards: readonly TrackReward[]): PrizeLayout => {
  const points = rewards.map(({ requiredPoints }) => requiredPoints);
  const least = points.length === 0 ? 0 : Math.max(0, Math.min(...points));
  const most = Math.max(0, ...points);
  const step = findStepPoints(rewards, most);
  const findStart = (scale: number): number => Math.max(0, FIRST_PLACE - least * scale);
  const findRoom = (scale: number): number => Math.max(1, PRIZE_AREA_WIDTH - FIRST_PLACE - findStart(scale));
  let scale = (PRIZE_WIDTH + PRIZE_SPACING) / step;
  const pagePoints = Math.max(1, Math.floor(findRoom(scale) / scale / step)) * step;
  const canFit = (tried: number): boolean => pagePoints * tried <= findRoom(tried) + NEARLY;
  let tooWide = scale;
  for (let doubling = 0; doubling < DOUBLINGS && canFit((tooWide *= 2)); doubling++) scale = tooWide;
  for (let halving = 0; halving < HALVINGS; halving++) {
    const middle = (scale + tooWide) / 2;
    if (canFit(middle)) scale = middle;
    else tooWide = middle;
  }
  const pageCount = Math.max(1, ...points.map((required) => findPageIndex(required, pagePoints) + 1));
  return { pageCount, pagePoints, scale, start: findStart(scale) };
};

export const findPage = (layout: PrizeLayout, points: number): number =>
  Math.min(layout.pageCount - 1, findPageIndex(points, layout.pagePoints));

export const placePoints = (layout: PrizeLayout, points: number, page: number): number =>
  layout.start + (points - page * layout.pagePoints) * layout.scale;
