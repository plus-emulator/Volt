const POINTS_NAMES: Readonly<Record<number, string>> = {
  [-1]: 'credits',
  0: 'duckets',
  5: 'diamonds',
  101: 'stars',
  102: 'snowflakes',
  103: 'snowflakes',
  104: 'letters',
  105: 'popsicles',
};

const FIRST_SEASONAL_TYPE = 101;
const LAST_SEASONAL_TYPE = 105;

export const CREDITS_IMAGE = 'wallet/-1.png';

export const locatePointsImage = (pointsType: number): string => `wallet/${pointsType}.png`;

export const findPointsName = (pointsType: number): string => POINTS_NAMES[pointsType] ?? 'points';

export const isSeasonalType = (pointsType: number): boolean =>
  pointsType >= FIRST_SEASONAL_TYPE && pointsType <= LAST_SEASONAL_TYPE;
