import type { Badge } from '@volt/world';

const RANKED_BADGES = ['ACH_VipHC', 'HC']
  .flatMap((group) => [1, 2, 3, 4, 5].map((level) => `${group}${level}`))
  .toReversed();

export const findClubBadge = (owned: readonly Badge[] = []): string | undefined =>
  RANKED_BADGES.find((code) => owned.some((badge) => badge.code === code));
