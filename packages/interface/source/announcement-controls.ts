import type { Announcement, Announcements, HotelMessage } from '@volt/world';
import type { RewardWindows } from './reward-panel/create-reward-windows.ts';

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly commands: {
    readonly dismiss: (announcement: Announcement) => void;
    readonly add: (announcement: Announcement) => void;
  };
  readonly rewardWindows: RewardWindows;
  readonly locateMessageImage: (message: Pick<HotelMessage, 'image' | 'topic'>) => string | undefined;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
