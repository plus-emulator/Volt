import {
  type ConversationWindow,
  createConversationWindow,
  createForumWindow,
  createGiftOrder,
  createGroupWindows,
  createGuideWindows,
  createPanelRequests,
  createReportWindow,
  createRewardWindows,
  createRoomBrowsing,
  createStaffWindows,
  type ForumWindow,
  type GiftControls,
  type GroupControls,
  type GuideWindows,
  type PanelRequests,
  type ReportWindow,
  type RewardWindows,
  type RoomBrowsing,
  type StaffControls,
} from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { type Accessor, createSignal } from 'solid-js';

interface RequestSources
  extends Pick<
    HotelWorld,
    'conversations' | 'forums' | 'groups' | 'openForum' | 'reports' | 'room' | 'staffDesk' | 'wiredChests'
  > {
  readonly session: HotelSession;
}

export interface InterfaceRequests extends PanelRequests {
  readonly browsing: RoomBrowsing;
  readonly conversationWindow: ConversationWindow;
  readonly forumWindow: ForumWindow;
  readonly gifts: GiftControls;
  readonly groupWindows: GroupControls['windows'];
  readonly hasHiddenBubbles: Accessor<boolean>;
  readonly guideWindows: GuideWindows;
  readonly hideBubbles: (isHidden: boolean) => void;
  readonly reportWindow: ReportWindow;
  readonly rewardWindows: RewardWindows;
  readonly staff: Pick<StaffControls, 'commands' | 'loadCommands' | 'windows'>;
}

export const createInterfaceRequests = (sources: RequestSources): InterfaceRequests => {
  const { conversations, groups, reports, room, session, staffDesk, wiredChests } = sources;
  const panels = createPanelRequests();
  const [hasHiddenBubbles, hideBubbles] = createSignal(false);
  const windows = createStaffWindows();
  staffDesk.subscribe((change) => {
    if (change === 'opened') windows.open({ kind: 'start' });
    for (const shown of windows.shown()) {
      if (shown.kind === 'report' && !staffDesk.reportsById.has(shown.id)) windows.closeWindow('report', shown.id);
    }
  });
  return {
    browsing: createRoomBrowsing(room, () => panels.openPanel('navigator')),
    conversationWindow: createConversationWindow(conversations, session.friends),
    forumWindow: createForumWindow(sources, session.panelCommands.forums),
    gifts: createGiftOrder(),
    groupWindows: createGroupWindows(groups),
    hasHiddenBubbles,
    guideWindows: createGuideWindows(),
    hideBubbles,
    ...panels,
    reportWindow: createReportWindow(reports),
    rewardWindows: createRewardWindows(room, wiredChests),
    staff: { commands: session.panelCommands.staff, loadCommands: session.loadPanelCommands, windows },
  };
};
