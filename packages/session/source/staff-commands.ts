import {
  encodeAddressRoom,
  encodeClassifyHotelPlayers,
  encodeClassifyRoomPlayers,
  encodeCloseReports,
  encodeCloseReportWithSanction,
  encodeCloseRoom,
  encodeGiveNextSanction,
  encodeInspectPlayer,
  encodeInspectRoom,
  encodeReleaseReports,
  encodeRequestNextSanction,
  encodeRequestPastVisits,
  encodeRequestPlayerChat,
  encodeRequestReportChat,
  encodeRequestRoomChat,
  encodeTakeReports,
  encodeVisitPlayer,
} from '@volt/protocol/panel-packets.ts';
import type { NextSanctionOrder, ReportVerdict, RoomClosing, SanctionOrder, SanctionSubject } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { encodeSanction } from './sanction-packets.ts';

const NO_REPORT = -1;
const NO_PLAYER = -1;
const PRIVATE_ROOM = 0;
const ROOM_TONES = { caution: 0, message: 3 };
const VERDICT_NUMBERS: Readonly<Record<ReportVerdict, number>> = { useless: 1, abusive: 2, resolved: 3 };

export class StaffCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly inspectPlayer = (accountId: number): void => {
    this.#send(encodeInspectPlayer({ accountId }));
  };

  readonly classifyPlayers = (place: 'hotel' | 'room', className: string): void => {
    this.#send(
      place === 'hotel' ? encodeClassifyHotelPlayers({ className }) : encodeClassifyRoomPlayers({ className }),
    );
  };

  readonly visitPlayer = (playerName: string): void => {
    this.#send(encodeVisitPlayer({ playerName }));
  };

  readonly inspectRoom = (roomId: number): void => {
    this.#send(encodeInspectRoom({ roomId }));
  };

  readonly openPastVisits = (accountId: number): void => {
    this.#send(encodeRequestPastVisits({ accountId }));
  };

  readonly openPlayerChat = (accountId: number): void => {
    this.#send(encodeRequestPlayerChat({ accountId }));
  };

  readonly openRoomChat = (roomId: number): void => {
    this.#send(encodeRequestRoomChat({ roomType: PRIVATE_ROOM, roomId }));
  };

  readonly openReportChat = (reportId: number): void => {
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

  readonly requestNextSanction = (subject: SanctionSubject, topicId: number): void => {
    const { accountId = NO_PLAYER, reportId = NO_REPORT } = subject;
    this.#send(encodeRequestNextSanction({ reportId, accountId, topicId }));
  };

  readonly giveNextSanction = ({ accountId, reportId = NO_REPORT, text, topicId }: NextSanctionOrder): void => {
    this.#send(encodeGiveNextSanction({ accountId, topicId, text, reportId }));
    this.#send(encodeInspectPlayer({ accountId }));
  };

  readonly closeReportWithSanction = (reportId: number, topicId: number): void => {
    this.#send(encodeCloseReportWithSanction({ reportId, otherReportIds: [], topicId }));
  };

  readonly punish = (order: SanctionOrder): void => {
    this.#send(encodeSanction(order));
    this.#send(encodeInspectPlayer({ accountId: order.accountId }));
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
