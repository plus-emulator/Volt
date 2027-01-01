import type { Price } from '@volt/world';
import { DUCKETS } from './currency.ts';

export const priceInCredits = (credits: number): Price => ({ credits, points: 0, pointsType: DUCKETS });
