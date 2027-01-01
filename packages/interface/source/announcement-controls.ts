import type { Announcement, Announcements, Clicks, HotelMessage } from '@volt/world';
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
  readonly locateMessageImage: (message: Pick<HotelMessage, 'image' | 'topic'>) => string | undefined;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
