import type { HotelControls, ProgressControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';
import { createProgressDescriber } from '../hotel-files/progress-describer.ts';

export const createProgressControls = (
  { loadDescriber, locateImage, session, settings, world }: ControlSources,
  badges: HotelControls['badges'],
): ProgressControls => {
  const { assetUrl, ducketLimit = Number.POSITIVE_INFINITY, hasDailyTasks = true, hasQuests = true } = settings;
  const { isCitizenshipPromoted = false } = settings;
  const packedUrl = `${assetUrl}/packed`;
  return {
    progress: world.progress,
    hasQuests,
    hasDailyTasks,
    isCitizenshipPromoted,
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
  };
};
