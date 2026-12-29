import type { PassTrack, RewardView, SeasonMessage, StateMessage, TierView } from './generated/messages.ts';

type RewardState = 'later' | 'ready' | 'claimed' | 'locked';

interface TierProgress {
  readonly gained: number;
  readonly needed: number;
  readonly next: TierView | undefined;
}

export const TRACKS: readonly PassTrack[] = ['Gold', 'Free'];

export const listRewards = ({ free, gold }: TierView, track: PassTrack): readonly RewardView[] =>
  track === 'Gold' ? gold : free;

export const findRewardState = (
  { level, xpNeeded }: TierView,
  track: PassTrack,
  { freeClaimed, goldClaimed, goldPass, xp }: StateMessage,
): RewardState => {
  if ((track === 'Gold' ? goldClaimed : freeClaimed).includes(level)) return 'claimed';
  if (track === 'Gold' && !goldPass) return 'locked';
  return xpNeeded <= xp ? 'ready' : 'later';
};

export const countReady = (tier: TierView, progress: StateMessage): number =>
  TRACKS.filter((track) => listRewards(tier, track).length > 0 && findRewardState(tier, track, progress) === 'ready')
    .length;

export const measureProgress = ({ tiers }: SeasonMessage, { level, xp }: StateMessage): TierProgress => {
  const next = tiers.find((tier) => tier.level > level);
  const start = tiers.findLast((tier) => tier.level <= level)?.xpNeeded ?? 0;
  return next ? { gained: xp - start, needed: next.xpNeeded - start, next } : { gained: 1, needed: 1, next };
};

export const measureReachedColumns = (season: SeasonMessage, progress: StateMessage): number => {
  const { gained, needed, next } = measureProgress(season, progress);
  if (!next) return season.tiers.length - 0.5;
  const position = season.tiers.indexOf(next);
  const share = gained / needed;
  return position === 0 ? share / 2 : position - 0.5 + share;
};

export const findStartColumn = (season: SeasonMessage, progress: StateMessage): number => {
  const firstReady = season.tiers.findIndex((tier) => countReady(tier, progress) > 0);
  return firstReady === -1 ? measureReachedColumns(season, progress) : firstReady + 0.5;
};
