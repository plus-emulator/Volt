import type { ChatRecord } from '@volt/protocol';
import type { ChatRecordLine, StaffDesk } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const NO_TRADE_LOCK = '0';

const readChat = (chats: readonly ChatRecord[], reportedId?: number): readonly ChatRecordLine[] =>
  chats.flatMap(({ lines, roomId, roomName }) =>
    lines.map((line) => ({ ...line, accountId: reportedId ?? line.accountId, roomId, roomName })),
  );

export const applyStaffPacket = createPanelApplier<StaffDesk>({
  playerInspected: (desk, { accountId, tradeLockEnd, ...record }) =>
    desk.answer({
      kind: 'player',
      id: accountId,
      record: { ...record, tradeLockEnd: tradeLockEnd === NO_TRADE_LOCK ? undefined : tradeLockEnd },
    }),
  roomInspected: (desk, { ownerId, ownerName, roomId, ...record }) =>
    desk.answer({ kind: 'room', id: roomId, record: { ...record, owner: { id: ownerId, name: ownerName } } }),
  pastVisitsListed: (desk, { accountId, visits }) => desk.answer({ kind: 'visits', id: accountId, visits }),
  playerChatListed: (desk, { accountId, chats }) =>
    desk.answer({ kind: 'playerChat', id: accountId, lines: readChat(chats) }),
  roomChatListed: (desk, { chat }) => desk.answer({ kind: 'roomChat', id: chat.roomId, lines: readChat([chat]) }),
  reportChatListed: (desk, { chat, reportId, reportedId }) =>
    desk.answer({ kind: 'reportChat', id: reportId, lines: readChat([chat], reportedId) }),
});
