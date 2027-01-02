import type { Reward } from './reward.ts';

export type ArrivalNews =
  | { readonly kind: 'diamonds'; readonly amount: number }
  | { readonly kind: 'clubGift'; readonly gift: Reward | undefined }
  | { readonly kind: 'song'; readonly title: string; readonly creator: string }
  | { readonly kind: 'dragonClaim'; readonly answer: number }
  | { readonly kind: 'raffle'; readonly outcome: 'ongoing' | 'won' | 'lost' }
  | { readonly kind: 'recyclerBox' | 'earnings' }
  | { readonly kind: 'bubbleStyle'; readonly isAdded: boolean; readonly bubbleStyle: number };
