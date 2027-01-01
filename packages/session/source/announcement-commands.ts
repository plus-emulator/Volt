import type { Announcement, Announcements } from '@volt/world';

export class AnnouncementCommands {
  readonly #announcements: Announcements;

  constructor(announcements: Announcements) {
    this.#announcements = announcements;
  }

  readonly dismiss = (announcement: Announcement): void => this.#announcements.dismiss(announcement);

  readonly announceClubNeed = (): void => this.#announcements.add({ kind: 'group', news: { kind: 'clubNeeded' } });
}
