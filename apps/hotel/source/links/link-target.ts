import type {
  Contributions,
  ConversationWindow,
  ForumWindow,
  GroupControls,
  PanelName,
  ReportWindow,
  RoomBrowsing,
  Signpost,
  StaffControls,
  Tips,
} from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';

export interface LinkSources extends HotelWorld {
  readonly browsing: RoomBrowsing;
  readonly contributions: Contributions;
  readonly conversationWindow: ConversationWindow;
  readonly groupWindows: GroupControls['windows'];
  readonly session: HotelSession;
  readonly settings: Pick<HotelSettings, 'hasDailyTasks'>;
  readonly forumWindow: ForumWindow;
  readonly hasHiddenBubbles: () => boolean;
  readonly hideBubbles: (isHidden: boolean) => void;
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly reportWindow: ReportWindow;
  readonly signpost: Signpost;
  readonly staff: Pick<StaffControls, 'commands' | 'windows'>;
  readonly texts: Pick<HotelTexts, 'loadWindowTexts'>;
  readonly tips: Tips;
}

export type LinkTarget = () => void;

export type LinkReader = (path: readonly string[]) => LinkTarget | undefined;

export type LinkReaders = Readonly<Record<string, LinkReader>>;
