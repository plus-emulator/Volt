import type { MarketOffer } from '@volt/world';

const NO_AVERAGE = ' - ';

export const writeAveragePrice = ({ averagePrice }: MarketOffer): number | string => averagePrice || NO_AVERAGE;
