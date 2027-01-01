import type { FirstRoomTextKey } from './window-text-keys/first-room-text-keys.ts';

interface Currency {
  readonly name: string;
  readonly titleKey: FirstRoomTextKey;
  readonly pageLink?: string;
}

export const CREDITS = -1;
export const DUCKETS = 0;
export const DIAMONDS = 5;

const CURRENCIES: Readonly<Record<number, Currency>> = {
  [CREDITS]: { name: 'credits', titleKey: 'purse_coins' },
  [DUCKETS]: { name: 'duckets', titleKey: 'achievements.activitypoint.0', pageLink: 'catalog/open/ducket_info' },
  [DIAMONDS]: { name: 'diamonds', titleKey: 'achievements.activitypoint.5', pageLink: 'catalog/open/loyalty_info' },
  101: { name: 'stars', titleKey: 'stars.currency.name' },
  102: { name: 'snowflakes', titleKey: 'snowflakes.currency.name' },
  103: { name: 'snowflakes', titleKey: 'snowflakes.currency.name' },
  104: { name: 'letters', titleKey: 'letter.currency.name' },
  105: { name: 'popsicles', titleKey: 'popsicles.currency.name' },
};

const FIRST_SEASONAL_TYPE = 101;
const LAST_SEASONAL_TYPE = 105;

export const CREDITS_IMAGE = 'wallet/-1.png';

export const locatePointsImage = (pointsType: number): string => `wallet/${pointsType}.png`;

export const findCurrency = (pointsType: number): Currency | undefined => CURRENCIES[pointsType];

export const findPointsName = (pointsType: number): string => findCurrency(pointsType)?.name ?? 'points';

export const readPointsTitle = (readText: (key: FirstRoomTextKey) => string, pointsType: number): string => {
  const currency = findCurrency(pointsType);
  return currency ? readText(currency.titleKey) : findPointsName(pointsType);
};

export const isSeasonalType = (pointsType: number): boolean =>
  pointsType >= FIRST_SEASONAL_TYPE && pointsType <= LAST_SEASONAL_TYPE;
