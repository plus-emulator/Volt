import type { Badges, BadgeSlots } from '@volt/world';

export interface BadgeText {
  readonly title: string;
  readonly text: string;
}

export type BadgeDescriber = (code: string) => BadgeText;

export interface BadgeControls {
  readonly badges: Badges;
  readonly locateBadge: (code: string) => string;
  readonly loadDescriber: () => Promise<BadgeDescriber>;
  readonly loadAchievementDescriber: () => Promise<BadgeDescriber>;
  readonly requestOwned: () => void;
  readonly requestWorn: (accountId: number) => void;
  readonly wear: (slots: BadgeSlots) => void;
}
