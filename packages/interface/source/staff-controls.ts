import type { ReportVerdict, RoomClosing, Sanction, StaffDesk } from '@volt/world';

interface StaffCommands {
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

export interface StaffControls {
  readonly desk: StaffDesk;
  readonly commands: StaffCommands;
}
