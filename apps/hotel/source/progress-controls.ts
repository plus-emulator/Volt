import type { BadgeControls, HotelControls, ProgressControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from './keep-loaded.ts';
import { createProgressDescriber } from './progress-describer.ts';

interface ProgressSurroundings {
  readonly badges: BadgeControls;
  readonly shop: HotelControls['shop'];
}

export const createProgressControls = (
  { loadDescriber, session, settings, stage, world }: ControlSources,
  { badges, shop }: ProgressSurroundings,
): ProgressControls => {
  const { assetUrl, ducketLimit = Number.POSITIVE_INFINITY, hasDailyTasks = true, hasQuests = true } = settings;
  const packedUrl = `${assetUrl}/packed`;
  const { locateImage } = shop;
  return {
    player: world.player,
    progress: world.progress,
    purse: world.purse,
    badges,
    newThings: { newThings: world.newThings, markSeen: session.panelCommands.newThings.markSeen },
    hasQuests,
    hasDailyTasks,
    ducketLimit,
    commands: session.panelCommands.progress,
    loadDescriber: keepText(`${packedUrl}/progress-texts.txt`, createProgressDescriber),
    loadQuestDescriber: keepText(`${packedUrl}/quest-texts.txt`, createProgressDescriber),
    loadRewardDescriber: async (rewards) => {
      const { loadRewardDescriber } = await import('@volt/interface/reward-describer');
      return loadRewardDescriber(
        { badgeControls: badges, loadFurnitureDescriber: loadDescriber, locateImage },
        rewards,
      );
    },
    loadFurnitureFinder: stage.contents.loadFurnitureFinder,
    locateImage,
  };
};
