import type {
  NextSanctionOrder,
  ReportVerdict,
  RoomClosing,
  SanctionOrder,
  SanctionSubject,
  StaffDesk,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface StaffCommands {
  readonly inspectPlayer: (accountId: number) => void;
  readonly classifyPlayers: (place: 'hotel' | 'room', className: string) => void;
  readonly visitPlayer: (playerName: string) => void;
  readonly inspectRoom: (roomId: number) => void;
  readonly openPastVisits: (accountId: number) => void;
  readonly openPlayerChat: (accountId: number) => void;
  readonly openRoomChat: (roomId: number) => void;
  readonly openReportChat: (reportId: number) => void;
  readonly takeReport: (reportId: number) => void;
  readonly releaseReports: (reportIds: readonly number[]) => void;
  readonly closeReport: (reportId: number, verdict: ReportVerdict) => void;
  readonly punish: (order: SanctionOrder) => void;
  readonly requestNextSanction: (subject: SanctionSubject, topicId: number) => void;
  readonly giveNextSanction: (order: NextSanctionOrder) => void;
  readonly closeReportWithSanction: (reportId: number, topicId: number) => void;
  readonly addressRoom: (tone: 'caution' | 'message', text: string) => void;
  readonly closeRoom: (roomId: number, closing: RoomClosing) => void;
}

type NumberedKind =
  'message' | 'sanction' | 'report' | 'player' | 'visits' | 'room' | 'playerChat' | 'reportChat' | 'roomChat';

export type StaffWindow =
  { readonly kind: 'start' | 'reports' | 'classes' } | { readonly kind: NumberedKind; readonly id: number };

type OpenStaffWindow = StaffWindow & { readonly callCount: number };

interface StaffWindows {
  readonly shown: Accessor<readonly OpenStaffWindow[]>;
  readonly open: (window: StaffWindow) => void;
  readonly closeWindow: (kind: StaffWindow['kind'], id?: number) => void;
  readonly close: () => void;
}

export interface StaffControls {
  readonly desk: StaffDesk;
  readonly commands: StaffCommands;
  readonly loadCommands: () => void;
  readonly windows: StaffWindows;
}

const MOST_WINDOWS = 12;

const isSameWindow = (window: StaffWindow, kind: StaffWindow['kind'], id: number | undefined): boolean =>
  window.kind === kind && (!('id' in window) || window.id === id);

const isPlayerTool = (window: StaffWindow, kind: StaffWindow['kind'], id: number | undefined): boolean =>
  kind === 'player' && (window.kind === 'message' || window.kind === 'sanction') && window.id === id;

export const createStaffWindows = (): StaffWindows => {
  const [shown, setShown] = createSignal<readonly OpenStaffWindow[]>([]);
  return {
    shown,
    open: (window) => {
      const id = 'id' in window ? window.id : undefined;
      setShown((windows) => {
        const earlier = windows.find((each) => isSameWindow(each, window.kind, id));
        const called = { ...window, callCount: (earlier?.callCount ?? 0) + 1 };
        return [...windows.filter((each) => each !== earlier), called].slice(-MOST_WINDOWS);
      });
    },
    closeWindow: (kind, id) =>
      setShown((windows) => windows.filter((each) => !isSameWindow(each, kind, id) && !isPlayerTool(each, kind, id))),
    close: () => setShown([]),
  };
};
