export const EARNING_SOURCES = [
  'tutorial',
  'dailyGift',
  'achievements',
  'marketplace',
  'club',
  'levels',
  'roomBundles',
  'bonusBag',
  'donations',
  'surpriseBoxes',
  'snowstorm',
  'games',
  'wiredChests',
  'agencies',
] as const;

export type EarningSource = (typeof EARNING_SOURCES)[number];

export type EarnedKind = 'duckets' | 'credits' | 'products';

export type EarnedAmounts = Readonly<Record<EarnedKind, number>>;

export interface Earning {
  readonly source: EarningSource;
  readonly amounts: EarnedAmounts;
}
