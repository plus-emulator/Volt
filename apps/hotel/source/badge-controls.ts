import type { BadgeControls, BadgeDescriber } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Badges } from '@volt/world';
import { loadBadgeDescriber } from './badge-describer.ts';

interface BadgeSources {
  readonly badges: Badges;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly locateBadge: (code: string) => string;
}

export const createBadgeControls = ({ assetUrl, badges, locateBadge, session }: BadgeSources): BadgeControls => {
  let describer: Promise<BadgeDescriber> | undefined;
  let achievementDescriber: Promise<BadgeDescriber> | undefined;
  return {
    badges,
    locateBadge,
    loadDescriber: () => {
      describer ??= loadBadgeDescriber(`${assetUrl}/packed/badge-texts.txt`, badges);
      return describer;
    },
    loadAchievementDescriber: () => {
      achievementDescriber ??= loadBadgeDescriber(`${assetUrl}/packed/achievement-texts.txt`, badges);
      return achievementDescriber;
    },
    requestOwned: session.belongings.badges.requestOwned,
    requestWorn: session.belongings.badges.requestWorn,
    wear: session.belongings.badges.wear,
  };
};
