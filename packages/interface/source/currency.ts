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

export const CREDITS_IMAGE = 'wallet/-1.png';

export const locatePointsImage = (pointsType: number): string => `wallet/${pointsType}.png`;

export const findPointsName = (pointsType: number): string => POINTS_NAMES[pointsType] ?? 'points';
