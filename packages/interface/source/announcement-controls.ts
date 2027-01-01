import type { Announcement, Announcements, Clicks, HotelMessage, Reward } from '@volt/world';
import type { LinkControls } from './link-controls.ts';
import type { RewardDescriber } from './load-reward-describer.ts';
import type { RewardWindows } from './reward-panel/create-reward-windows.ts';

export interface ClickControls {
  readonly clicks: Clicks;
  readonly commands: {
    readonly pauseRules: (isPaused: boolean) => void;
    readonly endPause: () => void;
  };
}

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly commands: {
    readonly dismiss: (announcement: Announcement) => void;
    readonly announceClubNeed: () => void;
  };
  readonly clicks: ClickControls;
  readonly rewardWindows: RewardWindows;
  readonly links: LinkControls;
  readonly locateMessageImage: (message: Pick<HotelMessage, 'image' | 'topic'>) => string | undefined;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadRewardDescriber: (rewards: readonly Reward[]) => Promise<RewardDescriber>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
