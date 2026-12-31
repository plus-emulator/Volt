import type { RoomVisit } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

const MOST_SENT_REPORTS = 100;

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

export type ReportNews = 'tooSoon' | 'withdrawn';

export type ReportVerdict = 'useless' | 'abusive' | 'resolved';

export interface SentReport {
  readonly id: number;
  readonly subjectName: string;
  readonly topicId: number;
  readonly sentAt: number;
  readonly decision: { readonly verdict: ReportVerdict; readonly decidedAt: number } | undefined;
}

export type BullyReportOutcome = 'sent' | 'blocked' | 'silent' | 'alreadyReported' | 'invalid';

export interface ReportAnswer {
  readonly outcome: 'waiting' | BullyReportOutcome;
}

export class Reports extends Subscribable {
  #topicGroups: readonly ReportTopicGroup[] = [];
  #subject: ReportSubject | undefined;
  #waitingText: string | undefined;
  #sent: readonly SentReport[] = [];
  #lastId = 0;
  #answer: ReportAnswer | undefined;

  get topicGroups(): readonly ReportTopicGroup[] {
    return this.#topicGroups;
  }

  get subject(): ReportSubject | undefined {
    return this.#subject;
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

  readonly dismissAnswer = (): void => {
    this.#answer = undefined;
    this.announce();
  };

  listTopics(topicGroups: readonly ReportTopicGroup[]): void {
    this.#topicGroups = topicGroups;
    this.announce();
  }

  readonly start = (subject: ReportSubject): void => this.#choose(subject);

  readonly close = (): void => this.#choose(undefined);

  send({ subject, text, topicId }: Report): void {
    this.#lastId += 1;
    const sent = { id: this.#lastId, subjectName: subject.name, topicId, sentAt: Date.now(), decision: undefined };
    this.#sent = [sent, ...this.#sent].slice(0, MOST_SENT_REPORTS);
    this.#waitingText = text;
    this.announce();
  }

  refuse(waitingText: string): void {
    this.#dropUndecided();
    this.#waitingText = waitingText;
    this.#answer = { outcome: 'waiting' };
    this.announce();
  }

  decide(verdict: ReportVerdict): void {
    const decision = { verdict, decidedAt: Date.now() };
    this.#sent = this.#sent.map((report) => (report.decision ? report : { ...report, decision }));
    this.#finish();
  }

  withdraw(): void {
    this.#dropUndecided();
    this.#finish();
  }

  #dropUndecided(): void {
    this.#sent = this.#sent.filter(({ decision }) => decision);
  }

  #finish(): void {
    this.#waitingText = undefined;
    if (this.#answer?.outcome === 'waiting') this.#answer = undefined;
    this.announce();
  }

  #choose(subject: ReportSubject | undefined): void {
    this.#subject = subject;
    this.announce();
  }
}
