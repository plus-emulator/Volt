import {
  encodeBlockPlayer,
  encodeOpenProfile,
  encodeRequestBlocked,
  encodeSendReport,
  encodeUnblockPlayer,
  encodeWarnAsAmbassador,
  encodeWithdrawReport,
} from '@volt/protocol';
import type { Announcements, BlockList, Report, Reports, ReportSubject } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const NO_PLAYER = -1;
const NO_ROOM = 0;
const MOST_EVIDENCE = 100;
const REPORT_PAUSE_MILLISECONDS = 60_000;

interface SafetySurroundings {
  readonly announcements: Announcements;
  readonly blockList: BlockList;
  readonly reports: Reports;
}

const locateSubject = (subject: ReportSubject) => ({
  reportedId: subject.kind === 'room' ? NO_PLAYER : subject.accountId,
  roomId: subject.kind === 'friend' ? NO_ROOM : subject.roomId,
});

export class SafetyCommands {
  readonly #announcements: Announcements;
  readonly #blockList: BlockList;
  readonly #reports: Reports;
  readonly #send: PacketSender;
  #lastReportAt = Number.NEGATIVE_INFINITY;

  constructor({ announcements, blockList, reports }: SafetySurroundings, send: PacketSender) {
    this.#announcements = announcements;
    this.#blockList = blockList;
    this.#reports = reports;
    this.#send = send;
  }

  readonly sendReport = ({ evidence, subject, text, topicId }: Report): void => {
    if (performance.now() - this.#lastReportAt < REPORT_PAUSE_MILLISECONDS) {
      this.#announcements.add({ kind: 'report', news: 'tooSoon' });
      return;
    }
    const { reportedId, roomId } = locateSubject(subject);
    const spokenTexts = evidence.slice(-MOST_EVIDENCE).map((line) => ({ accountId: reportedId, text: line }));
    this.#send(encodeSendReport({ text, topicId, reportedId, roomId, evidence: spokenTexts }));
    this.#lastReportAt = performance.now();
    this.#reports.close();
    this.#reports.awaitAnswer(text);
    this.#announcements.add({ kind: 'report', news: 'sent' });
  };

  readonly withdrawReport = (): void => {
    this.#send(encodeWithdrawReport());
    this.#reports.finish();
    this.#announcements.add({ kind: 'report', news: 'withdrawn' });
  };

  readonly requestBlocked = (): void => {
    this.#send(encodeRequestBlocked());
  };

  readonly block = (accountId: number): void => {
    this.#send(encodeBlockPlayer({ accountId }));
  };

  readonly unblock = (accountId: number): void => {
    this.#send(encodeUnblockPlayer({ accountId }));
  };

  readonly requestBlockedName = (accountId: number): void => {
    this.#blockList.awaitName(accountId);
    this.#send(encodeOpenProfile({ accountId, canOpen: false }));
  };

  readonly warnAsAmbassador = (accountId: number): void => {
    this.#send(encodeWarnAsAmbassador({ accountId }));
  };
}
