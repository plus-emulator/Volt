import { encodeOpenProfile, encodeRemoveFriends } from '@volt/protocol';
import {
  encodeAnswerQuiz,
  encodeAppealReport,
  encodeBlockPlayer,
  encodeHideWord,
  encodeIgnorePlayer,
  encodeReportConversation,
  encodeReportForumMessage,
  encodeReportForumThread,
  encodeReportPhoto,
  encodeRequestHiddenWords,
  encodeRequestOwnSanctions,
  encodeRequestSentReports,
  encodeSendBullyReport,
  encodeSendReport,
  encodeShowWord,
  encodeStartQuiz,
  encodeUnblockPlayer,
  encodeWarnAsAmbassador,
  encodeWithdrawReport,
} from '@volt/protocol/panel-packets.ts';
import {
  type Announcements,
  type BlockList,
  type Friends,
  isEndingContact,
  type Report,
  type Reports,
  type ReportSubject,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const NO_PLAYER = -1;
const MOST_EVIDENCE = 100;
const REPORT_PAUSE_MILLISECONDS = 60_000;

interface SafetySurroundings {
  readonly announcements: Announcements;
  readonly blockList: BlockList;
  readonly friends: Friends;
  readonly reports: Reports;
}

const findReportedId = (subject: ReportSubject): number | undefined =>
  subject.kind === 'room' ? undefined : subject.accountId;

const encodeForumReport = (
  { groupId, messageId, threadId }: Extract<ReportSubject, { readonly kind: 'forum' }>,
  { text, topicId }: Report,
): Uint8Array<ArrayBuffer> =>
  messageId === undefined
    ? encodeReportForumThread({ groupId, threadId, topicId, text })
    : encodeReportForumMessage({ groupId, threadId, messageId, topicId, text });

const encodeReport = (report: Report): Uint8Array<ArrayBuffer> => {
  const { subject, text, topicId } = report;
  const reportedId = findReportedId(subject) ?? NO_PLAYER;
  const evidence = report.evidence.slice(-MOST_EVIDENCE).map((line) => ({ accountId: reportedId, text: line }));
  if (subject.kind === 'forum') return encodeForumReport(subject, report);
  if (subject.kind === 'friend') return encodeReportConversation({ text, topicId, reportedId, evidence });
  const { roomId } = subject;
  if (subject.kind !== 'photo') return encodeSendReport({ text, topicId, reportedId, roomId, evidence });
  const { furnitureId, state } = subject;
  return encodeReportPhoto({ state, roomId, reportedId, topicId, furnitureId, name: '', email: '' });
};

export class SafetyCommands {
  readonly #announcements: Announcements;
  readonly #blockList: BlockList;
  readonly #friends: Friends;
  readonly #reports: Reports;
  readonly #send: PacketSender;
  #lastReportAt = Number.NEGATIVE_INFINITY;

  constructor({ announcements, blockList, friends, reports }: SafetySurroundings, send: PacketSender) {
    this.#announcements = announcements;
    this.#blockList = blockList;
    this.#friends = friends;
    this.#reports = reports;
    this.#send = send;
  }

  readonly sendReport = (report: Report): void => {
    if (performance.now() - this.#lastReportAt < REPORT_PAUSE_MILLISECONDS) {
      this.#announcements.add({ kind: 'report', news: 'tooSoon' });
      return;
    }
    this.#send(encodeReport(report));
    this.#lastReportAt = performance.now();
    this.#reports.send(report);
    if (isEndingContact(report.topicId)) this.#avoid(findReportedId(report.subject));
  };

  readonly withdrawReport = (): void => {
    this.#send(encodeWithdrawReport());
    this.#reports.finishWaiting();
  };

  readonly requestSentReports = (): void => this.#send(encodeRequestSentReports());

  readonly appealReport = (reportId: number): void => {
    this.#send(encodeAppealReport({ reportId }));
    this.#reports.appeal(reportId);
  };

  readonly requestOwnSanctions = (): void => this.#send(encodeRequestOwnSanctions());

  readonly requestHiddenWords = (): void => this.#send(encodeRequestHiddenWords());

  readonly hideWord = (word: string): void => this.#send(encodeHideWord({ word }));

  readonly showWord = (word: string): void => this.#send(encodeShowWord({ word }));

  readonly dismissAnswer = (): void => this.#reports.dismissAnswer();

  readonly sendBullyReport = (accountId: number, roomId: number): void => {
    this.#send(encodeSendBullyReport({ accountId, roomId }));
  };

  readonly block = (accountId: number): void => {
    this.#send(encodeBlockPlayer({ accountId }));
  };

  readonly unblock = (accountId: number): void => {
    this.#send(encodeUnblockPlayer({ accountId }));
  };

  readonly requestBlockedName = (accountId: number): void => {
    if (this.#blockList.awaitName(accountId)) this.#send(encodeOpenProfile({ accountId, canOpen: false }));
  };

  readonly startQuiz = (code: string): void => this.#send(encodeStartQuiz({ code }));

  readonly answerQuiz = (code: string, answers: readonly number[]): void =>
    this.#send(encodeAnswerQuiz({ code, answers }));

  readonly warnAsAmbassador = (accountId: number): void => {
    this.#send(encodeWarnAsAmbassador({ accountId }));
  };

  #avoid(accountId: number | undefined): void {
    if (accountId === undefined) return;
    this.#send(encodeIgnorePlayer({ accountId }));
    if (this.#friends.friendsById.has(accountId)) this.#send(encodeRemoveFriends({ friendIds: [accountId] }));
  }
}
