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

export type BullyReportOutcome = 'sent' | 'blocked' | 'silent' | 'alreadyReported' | 'invalid';

export interface ReportAnswer {
  readonly outcome: 'waiting' | BullyReportOutcome;
}

export class Reports extends Subscribable {
  #topicGroups: readonly ReportTopicGroup[] = [];
  #subject: ReportSubject | undefined;
  #waitingText: string | undefined;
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

  get answer(): ReportAnswer | undefined {
    return this.#answer;
  }

  receiveAnswer(outcome: ReportAnswer['outcome']): void {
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

  awaitAnswer(waitingText: string): void {
    this.#waitingText = waitingText;
    this.announce();
  }

  finish(): void {
    this.#waitingText = undefined;
    if (this.#answer?.outcome === 'waiting') this.#answer = undefined;
    this.announce();
  }

  #choose(subject: ReportSubject | undefined): void {
    this.#subject = subject;
    this.announce();
  }
}
