import type { BadgeControls, BadgeDescriber } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Badges } from '@volt/world';
import { loadBadgeDescriber } from './badge-describer.ts';

interface BadgeSources {
  readonly badges: Badges;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly imageUrl: string;
}

export const createBadgeControls = ({ assetUrl, badges, imageUrl, session }: BadgeSources): BadgeControls => {
  let describer: Promise<BadgeDescriber> | undefined;
  return {
    badges,
    locateBadge: (code) => `${imageUrl}/album1584/${encodeURIComponent(code)}.gif`,
    loadDescriber: () => {
      describer ??= loadBadgeDescriber(`${assetUrl}/packed/badge-texts.txt`, badges);
      return describer;
    },
    requestOwned: session.badges.requestOwned,
    requestWorn: session.badges.requestWorn,
    wear: session.badges.wear,
  };
};
