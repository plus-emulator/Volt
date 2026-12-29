import type { NamedPlayer } from './ownership.ts';

export interface StaffReport {
  readonly id: number;
  readonly topicId: number;
  readonly text: string;
  readonly sentAt: number;
  readonly sender: NamedPlayer;
  readonly reported: NamedPlayer | undefined;
  readonly handler: NamedPlayer | undefined;
  readonly roomId: number;
}

export interface PlayerRecord {
  readonly name: string;
  readonly figure: string;
  readonly email: string;
  readonly isOnline: boolean;
  readonly minutesSinceRegistration: number;
  readonly minutesSinceVisit: number;
  readonly reportCount: number;
  readonly abusiveReportCount: number;
  readonly cautionCount: number;
  readonly banCount: number;
  readonly tradeLockCount: number;
  readonly tradeLockEnd: string | undefined;
}

export interface RoomRecord {
  readonly name: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly owner: NamedPlayer;
  readonly isOwnerInside: boolean;
  readonly visitorCount: number;
}

export interface PastVisit {
  readonly roomId: number;
  readonly roomName: string;
  readonly hour: number;
  readonly minute: number;
}

export interface ChatRecordLine {
  readonly roomId: number;
  readonly roomName: string;
  readonly time: string;
  readonly accountId: number;
  readonly playerName: string;
  readonly text: string;
  readonly isHighlighted: boolean;
}

export type Sanction =
  | 'message'
  | 'caution'
  | 'mute'
  | 'kick'
  | 'banFor18Hours'
  | 'banFor7Days'
  | 'banFor30Days'
  | 'banForever'
  | 'lockTradingFor7Days'
  | 'lockTradingFor365Days';

export interface RoomClosing {
  readonly isLocking: boolean;
  readonly isRenaming: boolean;
  readonly isKicking: boolean;
}

export type StaffPage =
  | { readonly kind: 'reports' }
  | { readonly kind: 'report'; readonly id: number }
  | { readonly kind: 'player'; readonly id: number; readonly record?: PlayerRecord }
  | { readonly kind: 'visits'; readonly id: number; readonly visits?: readonly PastVisit[] }
  | { readonly kind: 'room'; readonly id: number; readonly record?: RoomRecord }
  | { readonly kind: 'playerChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] }
  | { readonly kind: 'reportChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] }
  | { readonly kind: 'roomChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] };

type NumberedPage = Extract<StaffPage, { readonly id: number }>;

export class StaffDesk {
  #reportsById: ReadonlyMap<number, StaffReport> = new Map();
  #playerTexts: readonly string[] = [];
  #roomTexts: readonly string[] = [];
  #pages: readonly StaffPage[] = [];
  readonly #listeners = new Set<() => void>();

  get reportsById(): ReadonlyMap<number, StaffReport> {
    return this.#reportsById;
  }

  get playerTexts(): readonly string[] {
    return this.#playerTexts;
  }

  get roomTexts(): readonly string[] {
    return this.#roomTexts;
  }

  get page(): StaffPage | undefined {
    return this.#pages.at(-1);
  }

  get hasEarlierPage(): boolean {
    return this.#pages.length > 1;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  listTexts(playerTexts: readonly string[], roomTexts: readonly string[]): void {
    this.#playerTexts = playerTexts;
    this.#roomTexts = roomTexts;
  }

  listReports(reports: readonly StaffReport[]): void {
    this.#reportsById = new Map(reports.map((report) => [report.id, report]));
    this.#announce();
  }

  changeReport(report: StaffReport): void {
    this.#reportsById = new Map(this.#reportsById).set(report.id, report);
    this.#announce();
  }

  removeReport(reportId: number): void {
    this.listReports([...this.#reportsById.values()].filter(({ id }) => id !== reportId));
    this.#turnTo(this.#pages.filter((page) => page.kind !== 'report' || page.id !== reportId));
  }

  open(page: StaffPage): void {
    this.#turnTo([...this.#pages, page]);
  }

  complete(answered: NumberedPage): void {
    this.#turnTo(
      this.#pages.map((page) =>
        page.kind === answered.kind && 'id' in page && page.id === answered.id ? answered : page,
      ),
    );
  }

  readonly goBack = (): void => this.#turnTo(this.#pages.slice(0, -1));

  readonly close = (): void => this.#turnTo([]);

  #turnTo(pages: readonly StaffPage[]): void {
    this.#pages = pages;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
