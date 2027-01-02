import type { RoomVisit } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

interface ReportTopic {
  readonly id: number;
  readonly name: string;
}

export interface ReportTopicGroup {
  readonly name: string;
  readonly topics: readonly ReportTopic[];
}

export type ReportSubject =
  | {
      readonly kind: 'player';
      readonly accountId: number;
      readonly name: string;
      readonly roomId: number;
      readonly speechId: number | undefined;
    }
  | { readonly kind: 'friend'; readonly accountId: number; readonly name: string }
  | { readonly kind: 'room'; readonly roomId: number; readonly name: string }
  | {
      readonly kind: 'photo';
      readonly accountId: number;
      readonly name: string;
      readonly furnitureId: number;
      readonly roomId: number;
      readonly state: string;
    }
  | {
      readonly kind: 'forum';
      readonly accountId: number;
      readonly name: string;
      readonly groupId: number;
      readonly threadId: number;
      readonly messageId: number | undefined;
    };

export const chooseVisitedRoom = ({ details, roomId }: Pick<RoomVisit, 'details' | 'roomId'>): ReportSubject => ({
  kind: 'room',
  roomId,
  name: details?.name ?? '',
});

export interface Report {
  readonly subject: ReportSubject;
  readonly topicId: number;
  readonly text: string;
  readonly evidence: readonly string[];
}

const HARMLESS_TOPIC = 21;

export const isEndingContact = (topicId: number): boolean => topicId !== HARMLESS_TOPIC;

export type ReportNews = 'tooSoon' | 'withdrawn';

export type ReportVerdict = 'useless' | 'abusive' | 'resolved';

export type AppealState = 'none' | 'waiting' | 'accepted' | 'rejected';

export interface SentReport {
  readonly id: number;
  readonly subjectName: string;
  readonly topicId: number;
  readonly sentAt: number;
  readonly decidedAt: number | undefined;
  readonly hasAction: boolean;
  readonly isDecidedByMachine: boolean;
  readonly appealState: AppealState;
  readonly appealedAt: number | undefined;
  readonly appealDecidedAt: number | undefined;
}

export type BullyReportOutcome =
  'sent' | 'blocked' | 'silent' | 'alreadyReported' | 'tooSoon' | 'valid' | 'invalid' | 'undecided';

interface ReportAnswer {
  readonly outcome: 'waiting' | BullyReportOutcome;
}

export class Reports extends Subscribable<[change?: 'sent']> {
  #topicGroups: readonly ReportTopicGroup[] = [];
  #waitingText: string | undefined;
  #sent: readonly SentReport[] = [];
  #answer: ReportAnswer | undefined;

  get topicGroups(): readonly ReportTopicGroup[] {
    return this.#topicGroups;
  }

  get waitingText(): string | undefined {
    return this.#waitingText;
  }

  get sent(): readonly SentReport[] {
    return this.#sent;
  }

  get answer(): ReportAnswer | undefined {
    return this.#answer;
  }

  receiveAnswer(outcome: BullyReportOutcome): void {
    this.#answer = { outcome };
    this.announce();
  }

  dismissAnswer(): void {
    this.#answer = undefined;
    this.announce();
  }

  listTopics(topicGroups: readonly ReportTopicGroup[]): void {
    this.#topicGroups = topicGroups;
    this.announce();
  }

  send({ text }: Report): void {
    this.#waitingText = text;
    this.announce('sent');
  }

  refuse(waitingText: string): void {
    this.#waitingText = waitingText;
    this.#answer = { outcome: 'waiting' };
    this.announce();
  }

  finishWaiting(): void {
    this.#waitingText = undefined;
    if (this.#answer?.outcome === 'waiting') this.#answer = undefined;
    this.announce();
  }

  listSent(sent: readonly SentReport[]): void {
    this.#sent = sent;
    this.announce();
  }

  appeal(reportId: number): void {
    this.listSent(
      this.#sent.map((report) =>
        report.id === reportId ? { ...report, appealState: 'waiting', appealedAt: Date.now() } : report,
      ),
    );
  }
}
