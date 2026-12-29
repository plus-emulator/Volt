export type Reward =
  | { readonly kind: 'currency'; readonly pointsType: number; readonly amount: number }
  | { readonly kind: 'floor' | 'wall'; readonly typeId: number; readonly amount: number }
  | { readonly kind: 'badge'; readonly code: string }
  | { readonly kind: 'effect'; readonly typeId: number; readonly minutes: number };

export interface RewardDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export type RewardDescriber = (reward: Reward) => RewardDescription;

export const CREDITS_TYPE = -1;
