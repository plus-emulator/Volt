export const CREDITS = -1;
export const DUCKETS = 0;
export const DIAMONDS = 5;

export type Reward =
  | { readonly kind: 'currency'; readonly pointsType: number; readonly amount: number }
  | { readonly kind: 'floor' | 'wall'; readonly typeId: number; readonly amount: number }
  | { readonly kind: 'badge'; readonly code: string }
  | { readonly kind: 'bot' | 'pet'; readonly amount: number }
  | { readonly kind: 'habbicon'; readonly habbiconId: number | undefined; readonly amount: number }
  | { readonly kind: 'effect'; readonly typeId: number; readonly minutes: number };

export type RewardStatus = 'ahead' | 'ready' | 'claimed';
