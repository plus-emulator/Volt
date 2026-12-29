import {
  type BadgeControls,
  type HotelControls,
  loadRewardDescriber,
  type ProgressControls,
  type ProgressDescriber,
  type RewardDescriber,
} from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { loadProgressDescriber } from './progress-describer.ts';

interface ProgressSurroundings {
  readonly badges: BadgeControls;
  readonly shop: HotelControls['shop'];
}

export const createProgressControls = (
  { loadDescriber, session, settings, stage, world }: ControlSources,
  { badges, shop }: ProgressSurroundings,
): ProgressControls => {
  const packedUrl = `${settings.assetUrl}/packed`;
  const { locateImage } = shop;
  let describer: Promise<ProgressDescriber> | undefined;
  let questDescriber: Promise<ProgressDescriber> | undefined;
  let rewardDescriber: Promise<RewardDescriber> | undefined;
  return {
    progress: world.progress,
    purse: world.purse,
    badges,
    commands: session.progress,
    loadDescriber: () => {
      describer ??= loadProgressDescriber(`${packedUrl}/progress-texts.txt`);
      return describer;
    },
    loadQuestDescriber: () => {
      questDescriber ??= loadProgressDescriber(`${packedUrl}/quest-texts.txt`);
      return questDescriber;
    },
    loadRewardDescriber: () => {
      rewardDescriber ??= loadRewardDescriber({
        badgeControls: badges,
        loadFurnitureDescriber: loadDescriber,
        locateImage,
      });
      return rewardDescriber;
    },
    loadFurnitureFinder: stage.contents.loadFurnitureFinder,
    locateImage,
  };
};
