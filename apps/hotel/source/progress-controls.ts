import type { ProgressControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from './keep-loaded.ts';
import { createProgressDescriber } from './progress-describer.ts';

export const createProgressControls = (
  { loadDescriber, locateImage, session, settings, stage, world }: ControlSources,
  { badges, newThings }: Pick<ProgressControls, 'badges' | 'newThings'>,
): ProgressControls => {
  const { assetUrl, ducketLimit = Number.POSITIVE_INFINITY, hasDailyTasks = true, hasQuests = true } = settings;
  const packedUrl = `${assetUrl}/packed`;
  return {
    player: world.player,
    progress: world.progress,
    purse: world.purse,
    badges,
    newThings,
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
