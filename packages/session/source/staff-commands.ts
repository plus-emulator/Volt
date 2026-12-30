import {
  encodeAddressRoom,
  encodeCloseReports,
  encodeCloseRoom,
  encodeInspectPlayer,
  encodeInspectRoom,
  encodeReleaseReports,
  encodeRequestPastVisits,
  encodeRequestPlayerChat,
  encodeRequestReportChat,
  encodeRequestRoomChat,
  encodeTakeReports,
} from '@volt/protocol';
import type { ReportVerdict, RoomClosing, Sanction, StaffDesk } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { encodeSanction } from './sanction-packets.ts';

const PRIVATE_ROOM = 0;
const ROOM_TONES = { caution: 0, message: 3 };
const VERDICT_NUMBERS: Readonly<Record<ReportVerdict, number>> = { useless: 1, abusive: 2, resolved: 3 };

export class StaffCommands {
  readonly #desk: StaffDesk;
  readonly #send: PacketSender;

  constructor(desk: StaffDesk, send: PacketSender) {
    this.#desk = desk;
    this.#send = send;
  }

  readonly inspectPlayer = (accountId: number): void => {
    this.#desk.open({ kind: 'player', id: accountId });
    this.#send(encodeInspectPlayer({ accountId }));
  };

  readonly inspectRoom = (roomId: number): void => {
    this.#desk.open({ kind: 'room', id: roomId });
    this.#send(encodeInspectRoom({ roomId }));
  };

  readonly openPastVisits = (accountId: number): void => {
    this.#desk.open({ kind: 'visits', id: accountId });
    this.#send(encodeRequestPastVisits({ accountId }));
  };

  readonly openPlayerChat = (accountId: number): void => {
    this.#desk.open({ kind: 'playerChat', id: accountId });
    this.#send(encodeRequestPlayerChat({ accountId }));
  };

  readonly openRoomChat = (roomId: number): void => {
    this.#desk.open({ kind: 'roomChat', id: roomId });
    this.#send(encodeRequestRoomChat({ roomType: PRIVATE_ROOM, roomId }));
  };

  readonly openReportChat = (reportId: number): void => {
    this.#desk.open({ kind: 'reportChat', id: reportId });
    this.#send(encodeRequestReportChat({ reportId }));
  };

  readonly takeReport = (reportId: number): void => {
    this.#send(encodeTakeReports({ reportIds: [reportId] }));
  };

  readonly releaseReports = (reportIds: readonly number[]): void => {
    this.#send(encodeReleaseReports({ reportIds }));
  };

  readonly closeReport = (reportId: number, verdict: ReportVerdict): void => {
    this.#send(encodeCloseReports({ verdict: VERDICT_NUMBERS[verdict], reportIds: [reportId] }));
  };

  readonly punish = (accountId: number, sanction: Sanction, text: string): void => {
    this.#send(encodeSanction(sanction, accountId, text));
    this.#send(encodeInspectPlayer({ accountId }));
  };

  readonly addressRoom = (tone: keyof typeof ROOM_TONES, text: string): void => {
    this.#send(encodeAddressRoom({ tone: ROOM_TONES[tone], text }));
  };

  readonly closeRoom = (roomId: number, { isKicking, isLocking, isRenaming }: RoomClosing): void => {
    this.#send(
      encodeCloseRoom({ roomId, locking: Number(isLocking), renaming: Number(isRenaming), kicking: Number(isKicking) }),
    );
    this.#send(encodeInspectRoom({ roomId }));
  };
}
