import type { Forum, OpenThread, ReportSubject } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';
import type { LinkControls } from '../link-controls.ts';

export interface ForumsPanelProps {
  readonly groups: GroupControls;
  readonly links: LinkControls;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (subject: ReportSubject) => void;
}

export interface OpenForumProps extends ForumsPanelProps {
  readonly forum: Forum;
}

export interface OpenThreadProps extends OpenForumProps {
  readonly open: OpenThread;
}
