import type { Contributions, PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type {
  Announcements,
  Catalogue,
  Navigator,
  Player,
  Preferences,
  Reports,
  Room,
  StaffDesk,
  Wired,
} from '@volt/world';

export interface LinkSources {
  readonly announcements: Announcements;
  readonly catalogue: Catalogue;
  readonly contributions: Contributions;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly preferences: Preferences;
  readonly reports: Reports;
  readonly room: Room;
  readonly session: HotelSession;
  readonly staffDesk: StaffDesk;
  readonly wired: Wired;
  readonly openPanel: (name: PanelName, section?: string) => void;
}

export type LinkTarget = () => void;

export type LinkReader = (path: readonly string[]) => LinkTarget | undefined;

export type LinkReaders = Readonly<Record<string, LinkReader>>;
