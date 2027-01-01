import type { StaffControls } from '../staff-controls.ts';

type RequestName =
  'inspectPlayer' | 'inspectRoom' | 'openPastVisits' | 'openPlayerChat' | 'openRoomChat' | 'openReportChat';

type RequestedKind = 'player' | 'message' | 'sanction' | 'room' | 'visits' | 'playerChat' | 'roomChat' | 'reportChat';

const REQUESTS: Readonly<Record<RequestedKind, RequestName>> = {
  player: 'inspectPlayer',
  message: 'inspectPlayer',
  sanction: 'inspectPlayer',
  room: 'inspectRoom',
  visits: 'openPastVisits',
  playerChat: 'openPlayerChat',
  roomChat: 'openRoomChat',
  reportChat: 'openReportChat',
};

export const openStaffWindow = (staff: StaffControls, kind: RequestedKind, id: number): void => {
  staff.windows.open({ kind, id });
  staff.commands[REQUESTS[kind]](id);
};
