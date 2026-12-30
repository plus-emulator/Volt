import type { ReportVerdict, RoomClosing, Sanction, StaffDesk } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

export interface StaffCommands {
  readonly inspectPlayer: (accountId: number) => void;
  readonly inspectRoom: (roomId: number) => void;
  readonly openPastVisits: (accountId: number) => void;
  readonly openPlayerChat: (accountId: number) => void;
  readonly openRoomChat: (roomId: number) => void;
  readonly openReportChat: (reportId: number) => void;
  readonly takeReport: (reportId: number) => void;
  readonly releaseReports: (reportIds: readonly number[]) => void;
  readonly closeReport: (reportId: number, verdict: ReportVerdict) => void;
  readonly punish: (accountId: number, sanction: Sanction, text: string) => void;
  readonly addressRoom: (tone: 'caution' | 'message', text: string) => void;
  readonly closeRoom: (roomId: number, closing: RoomClosing) => void;
}

type NumberedKind =
  'message' | 'sanction' | 'report' | 'player' | 'visits' | 'room' | 'playerChat' | 'reportChat' | 'roomChat';

export type StaffWindow = { readonly kind: 'start' | 'reports' } | { readonly kind: NumberedKind; readonly id: number };

interface StaffWindows {
  readonly shown: Accessor<readonly StaffWindow[]>;
  readonly open: (window: StaffWindow) => void;
  readonly closeWindow: (kind: StaffWindow['kind'], id?: number) => void;
  readonly close: () => void;
}

export interface StaffControls {
  readonly desk: StaffDesk;
  readonly commands: StaffCommands;
  readonly windows: StaffWindows;
}

const MOST_WINDOWS = 12;

const isSameWindow = (window: StaffWindow, kind: StaffWindow['kind'], id: number | undefined): boolean =>
  window.kind === kind && (!('id' in window) || window.id === id);

const isPlayerTool = (window: StaffWindow, kind: StaffWindow['kind'], id: number | undefined): boolean =>
  kind === 'player' && (window.kind === 'message' || window.kind === 'sanction') && window.id === id;

export const createStaffWindows = (requests: StaffCommands): Pick<StaffControls, 'commands' | 'windows'> => {
  const [shown, setShown] = createSignal<readonly StaffWindow[]>([]);
  const open = (window: StaffWindow): void => {
    const id = 'id' in window ? window.id : undefined;
    setShown((windows) => {
      const kept = windows.find((each) => isSameWindow(each, window.kind, id)) ?? window;
      return [...windows.filter((each) => each !== kept), kept].slice(-MOST_WINDOWS);
    });
  };
  const opening =
    (kind: NumberedKind, request: (id: number) => void) =>
    (id: number): void => {
      open({ kind, id });
      request(id);
    };
  return {
    windows: {
      shown,
      open,
      closeWindow: (kind, id) =>
        setShown((windows) => windows.filter((each) => !isSameWindow(each, kind, id) && !isPlayerTool(each, kind, id))),
      close: () => setShown([]),
    },
    commands: {
      ...requests,
      inspectPlayer: opening('player', requests.inspectPlayer),
      inspectRoom: opening('room', requests.inspectRoom),
      openPastVisits: opening('visits', requests.openPastVisits),
      openPlayerChat: opening('playerChat', requests.openPlayerChat),
      openRoomChat: opening('roomChat', requests.openRoomChat),
      openReportChat: opening('reportChat', requests.openReportChat),
    },
  };
};
