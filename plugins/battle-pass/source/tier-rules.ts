import type { PassTrack, RewardView, SeasonMessage, StateMessage, TierView } from './generated/messages.ts';

export type RewardState = 'empty' | 'later' | 'ready' | 'claimed' | 'locked';

interface TierProgress {
  readonly gained: number;
  readonly needed: number;
  readonly next: TierView | undefined;
}

export const TRACKS: readonly PassTrack[] = ['Gold', 'Free'];

export const listRewards = ({ free, gold }: TierView, track: PassTrack): readonly RewardView[] =>
  track === 'Gold' ? gold : free;

export const findRewardState = (
  tier: TierView,
  track: PassTrack,
  { freeClaimed, goldClaimed, goldPass, xp }: StateMessage,
): RewardState => {
  if (listRewards(tier, track).length === 0) return 'empty';
  if ((track === 'Gold' ? goldClaimed : freeClaimed).includes(tier.level)) return 'claimed';
  if (track === 'Gold' && !goldPass) return 'locked';
  return tier.xpNeeded <= xp ? 'ready' : 'later';
};

export const countReady = (tier: TierView, progress: StateMessage): number =>
  TRACKS.filter((track) => findRewardState(tier, track, progress) === 'ready').length;

export const measureProgress = ({ tiers }: SeasonMessage, { level, xp }: StateMessage): TierProgress => {
  const next = tiers.find((tier) => tier.level > level);
  const start = tiers.findLast((tier) => tier.level <= level)?.xpNeeded ?? 0;
  return next ? { gained: xp - start, needed: next.xpNeeded - start, next } : { gained: 1, needed: 1, next };
};

export const findStartColumn = ({ tiers }: SeasonMessage, progress: StateMessage, shownCount: number): number => {
  const current = tiers.findIndex(({ level }) => level === progress.level);
  const centred = current - Math.floor(shownCount / 2);
  const firstReady = tiers.findIndex((tier) => countReady(tier, progress) > 0);
  const wanted = firstReady === -1 ? centred : Math.max(Math.min(firstReady, centred), current - shownCount + 1);
  return Math.max(0, Math.min(wanted, tiers.length - shownCount));
};
