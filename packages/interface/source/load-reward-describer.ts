import type { Reward } from '@volt/world';
import type { BadgeControls } from './badge-controls.ts';
import type { FurnitureDescriber } from './building-controls.ts';
import { findPointsName, locatePointsImage } from './currency.ts';

export interface RewardDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export type RewardDescriber = (reward: Reward) => RewardDescription;

export interface RewardSources {
  readonly badgeControls: Pick<BadgeControls, 'loadDescriber' | 'locateBadge'>;
  readonly loadFurnitureDescriber: () => Promise<FurnitureDescriber>;
  readonly locateImage: (path: string) => string;
}

const PICTURELESS_TITLES = { bot: 'Bot', habbicon: 'Habbicon', pet: 'Pet' } as const;

const countTitle = (amount: number, title: string): string => (amount > 1 ? `${amount} × ${title}` : title);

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
      return {
        title: `${amount.toLocaleString()} ${findPointsName(pointsType)}`,
        iconUrl: locateImage(locatePointsImage(pointsType)),
      };
    }
    if (reward.kind === 'floor' || reward.kind === 'wall') {
      const { iconUrl, title } = describeFurniture(reward);
      return { title: countTitle(amount, title), iconUrl };
    }
    return { title: countTitle(amount, PICTURELESS_TITLES[reward.kind]), iconUrl: '' };
  };
};
