import type { ChatRecord, StaffDesk } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const NO_TRADE_LOCK = '0';
const ONLY_LIST = 0;

const readReportChat = (chat: ChatRecord, reportedId: number): ChatRecord => ({
  ...chat,
  lines: chat.lines.map((line) => ({ ...line, accountId: reportedId })),
});

export const applyStaffPacket = createPanelApplier<StaffDesk>({
  playerInspected: (desk, { accountId, tradeLockEnd, ...record }) =>
    desk.answer({
      kind: 'player',
      id: accountId,
      record: { ...record, tradeLockEnd: tradeLockEnd === NO_TRADE_LOCK ? undefined : tradeLockEnd },
    }),
  roomInspected: (desk, { ownerId, ownerName, roomId, ...record }) =>
    desk.answer({ kind: 'room', id: roomId, record: { ...record, owner: { id: ownerId, name: ownerName } } }),
  nextSanctionShown: (desk, { accountId, hours, name, reportId }) =>
    desk.answer({
      kind: reportId > 0 ? 'reportSanction' : 'playerSanction',
      id: reportId > 0 ? reportId : accountId,
      sanction: { name, hours },
    }),
  pastVisitsListed: (desk, { accountId, playerName, visits }) =>
    desk.answer({ kind: 'visits', id: accountId, playerName, visits }),
  playersClassified: (desk, { players }) =>
    desk.answer({
      kind: 'classes',
      id: ONLY_LIST,
      players: players.map(({ accountId, ...player }) => ({ id: accountId, ...player })),
    }),
  playerChatListed: (desk, { accountId, chats, playerName }) =>
    desk.answer({
      kind: 'playerChat',
      id: accountId,
      subject: playerName,
      partyRoles: new Map([[accountId, 'inspected']]),
      chats,
    }),
  roomChatListed: (desk, { chat }) =>
    desk.answer({ kind: 'roomChat', id: chat.roomId, subject: chat.roomName, partyRoles: new Map(), chats: [chat] }),
  reportChatListed: (desk, { chat, reportId, reportedId, senderId }) =>
    desk.answer({
      kind: 'reportChat',
      id: reportId,
      subject: '',
      partyRoles: new Map([
        [senderId, 'inspected'],
        [reportedId, 'reported'],
      ]),
      chats: [readReportChat(chat, reportedId)],
    }),
});
