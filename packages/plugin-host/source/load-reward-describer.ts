import type { BadgeControls, FurnitureDescriber } from '@volt/interface';
import type { RewardDescriber } from '@volt/plugin-api';
import { describeCurrency } from './describe-currency.ts';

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
      const { imageUrl, name } = describeCurrency(locateImage, reward.pointsType);
      return { title: `${amount.toLocaleString()} ${name}`, iconUrl: imageUrl };
    }
    const { iconUrl, title } = describeFurniture(reward);
    return { title: amount > 1 ? `${amount} × ${title}` : title, iconUrl };
  };
};
