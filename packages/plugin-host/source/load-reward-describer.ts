import { type BadgeControls, findPointsName, type FurnitureDescriber, locatePointsImage } from '@volt/interface';
import type { RewardDescriber } from '@volt/plugin-api';

export interface RewardSources {
  readonly badgeControls: Pick<BadgeControls, 'loadDescriber' | 'locateBadge'>;
  readonly loadFurnitureDescriber: () => Promise<FurnitureDescriber>;
  readonly locateImage: (path: string) => string;
}

export const loadRewardDescriber = async (sources: RewardSources): Promise<RewardDescriber> => {
  const { badgeControls, loadFurnitureDescriber, locateImage } = sources;
  const [describeBadge, describeFurniture] = await Promise.all([
    badgeControls.loadDescriber(),
    loadFurnitureDescriber(),
  ]);
  return (reward) => {
    if (reward.kind === 'badge') {
      return { title: describeBadge(reward.code).title, iconUrl: badgeControls.locateBadge(reward.code) };
    }
    if (reward.kind === 'effect') {
      const { minutes, typeId } = reward;
      return { title: `Effect ${typeId} for ${minutes} min`, iconUrl: locateImage(`effects/fx_icon_${typeId}.png`) };
    }
    const { amount } = reward;
    if (reward.kind === 'currency') {
      const { pointsType } = reward;
      const title = `${amount.toLocaleString()} ${findPointsName(pointsType)}`;
      return { title, iconUrl: locateImage(locatePointsImage(pointsType)) };
    }
    const { iconUrl, title } = describeFurniture(reward);
    return { title: amount > 1 ? `${amount} × ${title}` : title, iconUrl };
  };
};
