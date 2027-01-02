import type { HotelControls, ProgressControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';

export const createProgressControls = (
  { loadDescriber, locateImage, session, settings, texts, world }: ControlSources,
  badges: HotelControls['badges'],
): ProgressControls => {
  const { assetUrl, ducketLimit = Number.POSITIVE_INFINITY, hasDailyTasks = true, hasQuests = true } = settings;
  const { isCitizenshipPromoted = false } = settings;
  const packedUrl = `${assetUrl}/packed`;
  const readDescriber = async (text: string) => {
    const { createProgressDescriber } = await import('../hotel-files/progress-describer.ts');
    return createProgressDescriber(text, texts.replacer);
  };
  return {
    progress: world.progress,
    hasQuests,
    hasDailyTasks,
    isCitizenshipPromoted,
    ducketLimit,
    commands: session.panelCommands.progress,
    loadDescriber: keepText(`${packedUrl}/progress-texts.txt`, readDescriber),
    loadQuestDescriber: keepText(`${packedUrl}/quest-texts.txt`, readDescriber),
    loadRewardDescriber: async (rewards) => {
      const { loadRewardDescriber } = await import('@volt/interface/reward-describer');
      return loadRewardDescriber(
        { badgeControls: badges, loadFurnitureDescriber: loadDescriber, locateImage },
        rewards,
      );
    },
  };
};
