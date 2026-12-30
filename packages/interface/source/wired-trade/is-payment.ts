import type { WiredTradeTerms } from '@volt/world';

export const isPayment = ({ reward }: WiredTradeTerms): boolean => reward.length === 0;
