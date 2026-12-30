import {
  encodeBuyPremium,
  encodeCancelQuest,
  encodeClaimDailyTask,
  encodeClaimEarnings,
  encodeClaimTrackReward,
  encodeOpenCalendarDoor,
  encodeOpenCalendarDoorAsStaff,
  encodeRequestAchievements,
  encodeRequestBadgeRanking,
  encodeRequestEarnings,
  encodeRequestQuests,
  encodeRequestTalentTrack,
  encodeStartNextQuest,
  encodeStartQuest,
  type IncomingPacket,
} from '@volt/protocol';
import { type Calendar, EARNING_SOURCES, type EarningSource, type Progress, type RankingScope } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { writeRankingScope } from './ranking-scope.ts';

const TALENT_TRACK_NAMES = ['citizenship', 'helper'];
export const RANKED_PLAYERS_PER_PAGE = 10;
const EVERY_SOURCE = 255;
const EARNINGS_CHANGES: ReadonlySet<IncomingPacket['kind']> = new Set(['earningsAdded', 'earningsClaimed']);

export class ProgressCommands {
  readonly #progress: Progress;
  readonly #send: PacketSender;

  constructor(progress: Progress, send: PacketSender) {
    this.#progress = progress;
    this.#send = send;
  }

  readonly requestAchievements = (): void => {
    this.#send(encodeRequestAchievements());
  };

  readonly requestQuests = (): void => {
    this.#send(encodeRequestQuests());
  };

  readonly startQuest = (questId: number): void => {
    this.#send(encodeStartQuest({ questId }));
  };

  readonly startNextQuest = (): void => {
    this.#progress.dismissFinishedQuest();
    this.#send(encodeStartNextQuest());
  };

  readonly cancelQuest = (questId: number): void => {
    this.#send(encodeCancelQuest({ questId }));
  };

  readonly claimDailyTask = (taskId: number): void => {
    this.#send(encodeClaimDailyTask({ taskId }));
  };

  readonly claimTrackReward = (trackId: string, rewardId: string): void => {
    this.#send(encodeClaimTrackReward({ trackId, rewardId }));
  };

  readonly buyPremium = (trackId: string): void => {
    if (this.#progress.premiumTrackId !== undefined) return;
    this.#progress.awaitPremium(trackId);
    this.#send(encodeBuyPremium({ trackId }));
  };

  readonly requestTalentTracks = (): void => {
    for (const name of TALENT_TRACK_NAMES) this.#send(encodeRequestTalentTrack({ name }));
  };

  readonly openCalendarDoor = (calendar: Calendar, day: number): void =>
    this.#openDoor(encodeOpenCalendarDoor, calendar, day);

  readonly openCalendarDoorAsStaff = (calendar: Calendar, day: number): void =>
    this.#openDoor(encodeOpenCalendarDoorAsStaff, calendar, day);

  readonly requestBadgeRanking = (scope: RankingScope, page: number): void => {
    this.#send(encodeRequestBadgeRanking({ ...writeRankingScope(scope), page, pageSize: RANKED_PLAYERS_PER_PAGE }));
  };

  readonly requestEarnings = (): void => {
    this.#send(encodeRequestEarnings());
  };

  readonly claimEarnings = (source?: EarningSource): void => {
    this.#send(encodeClaimEarnings({ category: source ? EARNING_SOURCES.indexOf(source) : EVERY_SOURCE }));
  };

  follow(kind: IncomingPacket['kind']): void {
    if (EARNINGS_CHANGES.has(kind)) this.requestEarnings();
  }

  #openDoor(encode: typeof encodeOpenCalendarDoor, { name }: Calendar, day: number): void {
    if (this.#progress.isOpeningDoor) return;
    this.#progress.awaitDoor(day);
    this.#send(encode({ calendarName: name, day }));
  }
}
