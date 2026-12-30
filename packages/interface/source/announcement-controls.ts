import type { Announcements, HotelMessage } from '@volt/world';
import type { LinkControls } from './link-controls.ts';

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly links: LinkControls;
  readonly locateMessageImage: (message: Pick<HotelMessage, 'image' | 'topic'>) => string | undefined;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
