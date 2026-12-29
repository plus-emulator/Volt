import type { Announcements } from '@volt/world';

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadCarriedItemTitles: () => Promise<ReadonlyMap<string, string>>;
}
