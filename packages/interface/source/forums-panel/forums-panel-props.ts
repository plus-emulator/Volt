import type { Forum, OpenThread, Player, ReportSubject } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';
import type { RoomView } from '../room-view.ts';

export interface ForumsPanelProps {
  readonly groups: GroupControls;
  readonly player: Player;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (subject: ReportSubject) => void;
}

export interface ForumPageProps extends ForumsPanelProps {
  readonly forum: Forum;
}

export interface ThreadPageProps extends ForumPageProps {
  readonly open: OpenThread;
}
