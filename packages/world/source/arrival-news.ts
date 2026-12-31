import type { Reward } from './reward.ts';

export type ArrivalNews =
  | { readonly kind: 'diamonds'; readonly amount: number }
  | { readonly kind: 'clubGift'; readonly gift: Reward | undefined }
  | { readonly kind: 'dragonClaim'; readonly answer: number }
  | { readonly kind: 'recyclerBox' | 'earnings' }
  | { readonly kind: 'bubbleStyle'; readonly isAdded: boolean; readonly bubbleStyle: number };
