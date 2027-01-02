import type { BadgeControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Badges } from '@volt/world';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';

interface BadgeSources {
  readonly badges: Badges;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly texts: HotelTexts;
  readonly locateBadge: (code: string) => string;
}

export const createBadgeControls = ({
  assetUrl,
  badges,
  locateBadge,
  session,
  texts: { replacer },
}: BadgeSources): BadgeControls => {
  const keepDescriber = (fileName: string) =>
    keepText(`${assetUrl}/packed/${fileName}`, async (texts) => {
      const { createBadgeDescriber } = await import('../hotel-files/badge-describer.ts');
      return createBadgeDescriber(texts, badges, replacer);
    });
  return {
    badges,
    locateBadge,
    loadDescriber: keepDescriber('badge-texts.txt'),
    loadAchievementDescriber: keepDescriber('achievement-texts.txt'),
    commands: session.panelCommands.badges,
  };
};
