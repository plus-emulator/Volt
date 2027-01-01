import {
  type ConversationWindow,
  createConversationWindow,
  createForumWindow,
  createGroupWindows,
  createReportWindow,
  createRewardWindows,
  createRoomBrowsing,
  createStaffWindows,
  type ForumWindow,
  type GiftControls,
  type GroupControls,
  type PanelName,
  type PanelRequest,
  type ReportWindow,
  type RewardWindows,
  type RoomBrowsing,
  type StaffControls,
} from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { GiftOrder } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface RequestSources
  extends Pick<
    HotelWorld,
    'conversations' | 'forums' | 'groups' | 'openForum' | 'reports' | 'room' | 'staffDesk' | 'wiredChests'
  > {
  readonly session: HotelSession;
}

export interface InterfaceRequests {
  readonly browsing: RoomBrowsing;
  readonly conversationWindow: ConversationWindow;
  readonly forumWindow: ForumWindow;
  readonly gifts: GiftControls;
  readonly groupWindows: GroupControls['windows'];
  readonly hasHiddenBubbles: Accessor<boolean>;
  readonly hideBubbles: (isHidden: boolean) => void;
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly reportWindow: ReportWindow;
  readonly rewardWindows: RewardWindows;
  readonly staff: Pick<StaffControls, 'commands' | 'loadCommands' | 'windows'>;
}

export const createInterfaceRequests = (sources: RequestSources): InterfaceRequests => {
  const { conversations, groups, reports, room, session, staffDesk, wiredChests } = sources;
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  const openPanel: InterfaceRequests['openPanel'] = (name, section) => setPanelRequest({ name, section });
  const [hasHiddenBubbles, hideBubbles] = createSignal(false);
  const [order, setOrder] = createSignal<GiftOrder>();
  const [recipientName, setRecipientName] = createSignal('');
  const windows = createStaffWindows();
  staffDesk.subscribe((change) => {
    if (change === 'opened') windows.open({ kind: 'start' });
    for (const shown of windows.shown()) {
      if (shown.kind === 'report' && !staffDesk.reportsById.has(shown.id)) windows.closeWindow('report', shown.id);
    }
  });
  return {
    browsing: createRoomBrowsing(() => openPanel('navigator')),
    conversationWindow: createConversationWindow(conversations, session.friends),
    forumWindow: createForumWindow(sources, session.panelCommands.forums),
    gifts: { order, setOrder, recipientName, setRecipientName },
    groupWindows: createGroupWindows(groups),
    hasHiddenBubbles,
    hideBubbles,
    openPanel,
    panelRequest,
    reportWindow: createReportWindow(reports),
    rewardWindows: createRewardWindows(room, wiredChests),
    staff: { commands: session.panelCommands.staff, loadCommands: session.loadPanelCommands, windows },
  };
};
