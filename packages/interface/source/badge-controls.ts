import type { Badges, BadgeSlots } from '@volt/world';

export interface BadgeText {
  readonly title: string;
  readonly text: string;
  readonly searched: string;
}

export type BadgeDescriber = (code: string) => BadgeText;

interface BadgeCommands {
  readonly requestOwned: () => void;
  readonly requestWorn: (accountId: number) => void;
  readonly requestDescription: (code: string) => void;
  readonly wear: (slots: BadgeSlots) => void;
}

export interface BadgeControls {
  readonly badges: Badges;
  readonly commands: BadgeCommands;
  readonly locateBadge: (code: string) => string;
  readonly loadDescriber: () => Promise<BadgeDescriber>;
  readonly loadAchievementDescriber: () => Promise<BadgeDescriber>;
}
