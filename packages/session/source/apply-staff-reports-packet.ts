import type { StaffReport as StaffReportEntry } from '@volt/protocol';
import type { NamedPlayer, StaffDesk, StaffReport } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const CLOSED_REPORT = 3;

const readPlayer = (id: number, name: string): NamedPlayer | undefined => (id > 0 ? { id, name } : undefined);

const readReport = (report: StaffReportEntry): StaffReport => ({
  id: report.id,
  topicId: report.topicId,
  sourceId: report.sourceId,
  priority: report.priority,
  text: report.text,
  sentAt: Date.now() - report.ageInMilliseconds,
  sender: { id: report.senderId, name: report.senderName },
  reported: readPlayer(report.reportedId, report.reportedName),
  handler: readPlayer(report.handlerId, report.handlerName),
  roomId: report.chatRecordId,
});

export const applyStaffReportsPacket = createPanelApplier<StaffDesk>({
  staffDeskOpened: (desk, { playerTexts, reports, roomTexts }) => {
    desk.listReports(reports.map(readReport));
    desk.listTexts(playerTexts, roomTexts);
  },
  staffReportChanged: (desk, { report }) => {
    if (report.state === CLOSED_REPORT) desk.removeReport(report.id);
    else desk.changeReport(readReport(report));
  },
});
