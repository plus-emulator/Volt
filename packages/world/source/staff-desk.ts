import type { NamedPlayer } from './ownership.ts';
import { Subscribable } from './subscribable.ts';

export interface StaffReport {
  readonly id: number;
  readonly topicId: number;
  readonly priority: number;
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
  readonly hasEvent: boolean;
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
  | { readonly kind: 'start' }
  | { readonly kind: 'reports' }
  | { readonly kind: 'message'; readonly id: number }
  | { readonly kind: 'sanction'; readonly id: number }
  | { readonly kind: 'report'; readonly id: number }
  | { readonly kind: 'player'; readonly id: number; readonly record?: PlayerRecord }
  | { readonly kind: 'visits'; readonly id: number; readonly visits?: readonly PastVisit[] }
  | { readonly kind: 'room'; readonly id: number; readonly record?: RoomRecord }
  | { readonly kind: 'playerChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] }
  | { readonly kind: 'reportChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] }
  | { readonly kind: 'roomChat'; readonly id: number; readonly lines?: readonly ChatRecordLine[] };

type NumberedPage = Extract<StaffPage, { readonly id: number }>;

const MOST_WINDOWS = 12;

const isSameWindow = (page: StaffPage, kind: StaffPage['kind'], id: number | undefined): boolean =>
  page.kind === kind && (!('id' in page) || page.id === id);

const isPlayerTool = (page: StaffPage, accountId: number | undefined): boolean =>
  (page.kind === 'message' || page.kind === 'sanction') && page.id === accountId;

export class StaffDesk extends Subscribable {
  #reportsById: ReadonlyMap<number, StaffReport> = new Map();
  #playerTexts: readonly string[] = [];
  #roomTexts: readonly string[] = [];
  #windows: readonly StaffPage[] = [];

  get reportsById(): ReadonlyMap<number, StaffReport> {
    return this.#reportsById;
  }

  get playerTexts(): readonly string[] {
    return this.#playerTexts;
  }

  get roomTexts(): readonly string[] {
    return this.#roomTexts;
  }

  get windows(): readonly StaffPage[] {
    return this.#windows;
  }

  listTexts(playerTexts: readonly string[], roomTexts: readonly string[]): void {
    this.#playerTexts = playerTexts;
    this.#roomTexts = roomTexts;
  }

  listReports(reports: readonly StaffReport[]): void {
    this.#reportsById = new Map(reports.map((report) => [report.id, report]));
    this.announce();
  }

  changeReport(report: StaffReport): void {
    this.#reportsById = new Map(this.#reportsById).set(report.id, report);
    this.announce();
  }

  removeReport(reportId: number): void {
    this.listReports([...this.#reportsById.values()].filter(({ id }) => id !== reportId));
    this.closeWindow('report', reportId);
  }

  open(page: StaffPage): void {
    const id = 'id' in page ? page.id : undefined;
    const kept = this.#windows.find((shown) => isSameWindow(shown, page.kind, id)) ?? page;
    this.#turnTo([...this.#windows.filter((shown) => shown !== kept), kept].slice(-MOST_WINDOWS));
  }

  complete(answered: NumberedPage): void {
    this.#turnTo(this.#windows.map((page) => (isSameWindow(page, answered.kind, answered.id) ? answered : page)));
  }

  readonly closeWindow = (kind: StaffPage['kind'], id?: number): void =>
    this.#turnTo(
      this.#windows.filter((page) => !isSameWindow(page, kind, id) && !(kind === 'player' && isPlayerTool(page, id))),
    );

  readonly close = (): void => this.#turnTo([]);

  #turnTo(windows: readonly StaffPage[]): void {
    this.#windows = windows;
    this.announce();
  }
}
