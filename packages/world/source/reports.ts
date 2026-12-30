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
  | { readonly kind: 'room'; readonly roomId: number }
  | {
      readonly kind: 'forum';
      readonly accountId: number;
      readonly name: string;
      readonly groupId: number;
      readonly threadId: number;
      readonly messageId: number | undefined;
    };

export interface Report {
  readonly subject: ReportSubject;
  readonly topicId: number;
  readonly text: string;
  readonly evidence: readonly string[];
}

export type ReportNews = 'tooSoon' | 'withdrawn';

export type ReportVerdict = 'useless' | 'abusive' | 'resolved';

export type BullyReportOutcome = 'sent' | 'blocked' | 'silent' | 'alreadyReported';

export class Reports extends Subscribable {
  #topicGroups: readonly ReportTopicGroup[] = [];
  #subject: ReportSubject | undefined;
  #waitingText: string | undefined;
  #isWaitingShown = false;
  #bullyReportOutcome: BullyReportOutcome | undefined;

  get topicGroups(): readonly ReportTopicGroup[] {
    return this.#topicGroups;
  }

  get subject(): ReportSubject | undefined {
    return this.#subject;
  }

  get waitingText(): string | undefined {
    return this.#waitingText;
  }

  get isWaitingShown(): boolean {
    return this.#isWaitingShown;
  }

  get bullyReportOutcome(): BullyReportOutcome | undefined {
    return this.#bullyReportOutcome;
  }

  answerBullyReport(outcome: BullyReportOutcome): void {
    this.#bullyReportOutcome = outcome;
    this.announce();
  }

  readonly dismissBullyReportOutcome = (): void => {
    this.#bullyReportOutcome = undefined;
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

  showWaiting(waitingText: string): void {
    this.#waitingText = waitingText;
    this.#isWaitingShown = true;
    this.announce();
  }

  readonly hideWaiting = (): void => {
    this.#isWaitingShown = false;
    this.announce();
  };

  finish(): void {
    this.#waitingText = undefined;
    this.#isWaitingShown = false;
    this.announce();
  }

  #choose(subject: ReportSubject | undefined): void {
    this.#subject = subject;
    this.announce();
  }
}
