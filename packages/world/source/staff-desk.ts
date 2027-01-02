import type { NamedPlayer } from './ownership.ts';
import { Subscribable } from './subscribable.ts';

export interface StaffReport {
  readonly id: number;
  readonly topicId: number;
  readonly sourceId: number;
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
  readonly lastPurchase: string;
  readonly identityBanCount: number;
  readonly classification: string;
  readonly lastSanction: string;
  readonly hoursSinceSanction: number;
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
  readonly time: string;
  readonly accountId: number;
  readonly playerName: string;
  readonly text: string;
  readonly isHighlighted: boolean;
}

export interface ChatRecord {
  readonly roomId: number;
  readonly roomName: string;
  readonly lines: readonly ChatRecordLine[];
}

export type PartyRole = 'inspected' | 'reported';

export type Sanction =
  | 'message'
  | 'caution'
  | 'mute'
  | 'kick'
  | 'banFor18Hours'
  | 'banFor7Days'
  | 'banFor30Days'
  | 'banFor30DaysAgain'
  | 'banForever'
  | 'lockTradingFor7Days'
  | 'lockTradingFor365Days';

export interface SanctionOrder {
  readonly accountId: number;
  readonly sanction: Sanction;
  readonly text: string;
  readonly topicId: number;
  readonly reportId?: number;
}

export type NextSanctionOrder = Omit<SanctionOrder, 'sanction'>;

export interface SanctionSubject {
  readonly accountId?: number;
  readonly reportId?: number;
}

export interface RoomClosing {
  readonly isLocking: boolean;
  readonly isRenaming: boolean;
  readonly isKicking: boolean;
}

export interface NextSanction {
  readonly name: string;
  readonly hours: number;
}

export interface ClassifiedPlayer extends NamedPlayer {
  readonly className: string;
}

export type StaffAnswer =
  | { readonly kind: 'classes'; readonly id: number; readonly players: readonly ClassifiedPlayer[] }
  | { readonly kind: 'playerSanction' | 'reportSanction'; readonly id: number; readonly sanction: NextSanction }
  | { readonly kind: 'player'; readonly id: number; readonly record: PlayerRecord }
  | { readonly kind: 'visits'; readonly id: number; readonly playerName: string; readonly visits: readonly PastVisit[] }
  | { readonly kind: 'room'; readonly id: number; readonly record: RoomRecord }
  | {
      readonly kind: 'playerChat' | 'reportChat' | 'roomChat';
      readonly id: number;
      readonly subject: string;
      readonly partyRoles: ReadonlyMap<number, PartyRole>;
      readonly chats: readonly ChatRecord[];
    };

const MOST_ANSWERS = 24;

export class StaffDesk extends Subscribable<[change?: 'opened']> {
  #reportsById: ReadonlyMap<number, StaffReport> = new Map();
  #playerTexts: readonly string[] = [];
  #roomTexts: readonly string[] = [];
  #answers: ReadonlyMap<string, StaffAnswer> = new Map();

  get reportsById(): ReadonlyMap<number, StaffReport> {
    return this.#reportsById;
  }

  get playerTexts(): readonly string[] {
    return this.#playerTexts;
  }

  get roomTexts(): readonly string[] {
    return this.#roomTexts;
  }

  findAnswer(kind: string, id: number): StaffAnswer | undefined {
    return this.#answers.get(`${kind}:${id}`);
  }

  listTexts(playerTexts: readonly string[], roomTexts: readonly string[]): void {
    this.#playerTexts = playerTexts;
    this.#roomTexts = roomTexts;
    this.announce('opened');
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
  }

  answer(answered: StaffAnswer): void {
    const key = `${answered.kind}:${answered.id}`;
    const kept = [...this.#answers].filter(([shown]) => shown !== key).slice(1 - MOST_ANSWERS);
    this.#answers = new Map([...kept, [key, answered]]);
    this.announce();
  }
}
