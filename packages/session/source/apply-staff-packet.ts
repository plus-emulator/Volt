import type { ChatRecord, StaffReport as StaffReportEntry } from '@volt/protocol';
import type { ChatRecordLine, NamedPlayer, StaffDesk, StaffReport } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const CLOSED_REPORT = 3;
const NO_TRADE_LOCK = '0';

const readPlayer = (id: number, name: string): NamedPlayer | undefined => (id > 0 ? { id, name } : undefined);

const readReport = (report: StaffReportEntry): StaffReport => ({
  id: report.id,
  topicId: report.topicId,
  text: report.text,
  sentAt: Date.now() - report.ageInMilliseconds,
  sender: { id: report.senderId, name: report.senderName },
  reported: readPlayer(report.reportedId, report.reportedName),
  handler: readPlayer(report.handlerId, report.handlerName),
  roomId: report.chatRecordId,
});

const readChat = (chats: readonly ChatRecord[]): readonly ChatRecordLine[] =>
  chats.flatMap(({ lines, roomId, roomName }) => lines.map((line) => ({ ...line, roomId, roomName })));

const STAFF_PACKET_APPLIERS: PacketAppliers<StaffDesk> = {
  staffDeskOpened: (desk, { playerTexts, reports, roomTexts }) => {
    desk.listTexts(playerTexts, roomTexts);
    desk.listReports(reports.map(readReport));
  },
  staffReportChanged: (desk, { report }) => {
    if (report.state === CLOSED_REPORT) desk.removeReport(report.id);
    else desk.changeReport(readReport(report));
  },
  playerInspected: (desk, { accountId, tradeLockEnd, ...record }) =>
    desk.complete({
      kind: 'player',
      id: accountId,
      record: { ...record, tradeLockEnd: tradeLockEnd === NO_TRADE_LOCK ? undefined : tradeLockEnd },
    }),
  roomInspected: (desk, { ownerId, ownerName, roomId, ...record }) =>
    desk.complete({ kind: 'room', id: roomId, record: { ...record, owner: { id: ownerId, name: ownerName } } }),
  pastVisitsListed: (desk, { accountId, visits }) => desk.complete({ kind: 'visits', id: accountId, visits }),
  playerChatListed: (desk, { accountId, chats }) =>
    desk.complete({ kind: 'playerChat', id: accountId, lines: readChat(chats) }),
  roomChatListed: (desk, { chat }) => desk.complete({ kind: 'roomChat', id: chat.roomId, lines: readChat([chat]) }),
  reportChatListed: (desk, { chat, reportId }) =>
    desk.complete({ kind: 'reportChat', id: reportId, lines: readChat([chat]) }),
};

export const applyStaffPacket = <Kind extends keyof PacketByKind>(
  desk: StaffDesk,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => STAFF_PACKET_APPLIERS[kind]?.(desk, packet, performance.now());
