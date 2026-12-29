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

export type ReportNews = 'sent' | 'tooSoon' | 'alreadyWaiting' | 'withdrawn';

export type ReportVerdict = 'useless' | 'abusive' | 'resolved';

export class Reports {
  #topicGroups: readonly ReportTopicGroup[] = [];
  #subject: ReportSubject | undefined;
  #waitingText: string | undefined;
  readonly #listeners = new Set<() => void>();

  get topicGroups(): readonly ReportTopicGroup[] {
    return this.#topicGroups;
  }

  get subject(): ReportSubject | undefined {
    return this.#subject;
  }

  get waitingText(): string | undefined {
    return this.#waitingText;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  listTopics(topicGroups: readonly ReportTopicGroup[]): void {
    this.#topicGroups = topicGroups;
    this.#announce();
  }

  readonly start = (subject: ReportSubject): void => this.#choose(subject);

  readonly close = (): void => this.#choose(undefined);

  awaitAnswer(waitingText: string): void {
    this.#waitingText = waitingText;
    this.#announce();
  }

  finish(): void {
    this.#waitingText = undefined;
    this.#announce();
  }

  #choose(subject: ReportSubject | undefined): void {
    this.#subject = subject;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
