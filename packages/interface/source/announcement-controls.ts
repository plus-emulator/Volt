import type { Announcements, HotelMessage, Reward } from '@volt/world';
import type { LinkControls } from './link-controls.ts';
import type { RewardDescriber } from './load-reward-describer.ts';

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly links: LinkControls;
  readonly locateMessageImage: (message: Pick<HotelMessage, 'image' | 'topic'>) => string | undefined;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadRewardDescriber: (rewards: readonly Reward[]) => Promise<RewardDescriber>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
