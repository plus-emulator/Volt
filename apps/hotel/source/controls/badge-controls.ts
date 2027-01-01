import type { BadgeControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Badges } from '@volt/world';
import { createBadgeDescriber } from '../hotel-files/badge-describer.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';

interface BadgeSources {
  readonly badges: Badges;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly locateBadge: (code: string) => string;
}

export const createBadgeControls = ({ assetUrl, badges, locateBadge, session }: BadgeSources): BadgeControls => {
  const keepDescriber = (fileName: string) =>
    keepText(`${assetUrl}/packed/${fileName}`, (texts) => createBadgeDescriber(texts, badges));
  return {
    badges,
    locateBadge,
    loadDescriber: keepDescriber('badge-texts.txt'),
    loadAchievementDescriber: keepDescriber('achievement-texts.txt'),
    commands: session.panelCommands.badges,
  };
};
