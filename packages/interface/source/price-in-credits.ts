import { DUCKETS, type Price } from '@volt/world';

export const priceInCredits = (credits: number): Price => ({ credits, points: 0, pointsType: DUCKETS });
