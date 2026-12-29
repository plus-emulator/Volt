import type { Announcements } from '@volt/world';

export interface AnnouncementControls {
  readonly announcements: Announcements;
  readonly loadMessageTexts: () => Promise<ReadonlyMap<string, string>>;
}
