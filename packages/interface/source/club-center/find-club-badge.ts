import type { Badge } from '@volt/world';

const STARTING_BADGE = 'HC1';
const RANKED_BADGES = ['ACH_VipHC', 'HC']
  .flatMap((group) => [1, 2, 3, 4, 5].map((level) => `${group}${level}`))
  .toReversed();

export const findClubBadge = (owned: readonly Badge[] = []): string =>
  RANKED_BADGES.find((code) => owned.some((badge) => badge.code === code)) ?? STARTING_BADGE;
