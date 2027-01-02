import { encodeRequestEarnings } from '@volt/protocol';
import {
  encodeBuyPremium,
  encodeCancelQuest,
  encodeCheckTalentTrackLevel,
  encodeClaimDailyTask,
  encodeClaimEarnings,
  encodeClaimTrackReward,
  encodeOpenCalendarDoor,
  encodeOpenCalendarDoorAsStaff,
  encodeRequestAchievements,
  encodeRequestBadgeRanking,
  encodeRequestDailyTasks,
  encodeRequestQuests,
  encodeRequestTalentTrack,
  encodeStartNextQuest,
  encodeStartQuest,
} from '@volt/protocol/panel-packets.ts';
import {
  type Calendar,
  EARNING_SOURCES,
  type EarningSource,
  type Progress,
  type RankingScope,
  TALENT_TRACK_NAMES,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { writeRankingScope } from './ranking-scope.ts';

export const RANKED_PLAYERS_PER_PAGE = 10;
const EVERY_SOURCE = 255;
const PREMIUM_WAIT_MILLISECONDS = 10_000;

export class ProgressCommands {
  readonly #progress: Progress;
  readonly #send: PacketSender;
  #premiumTimer: ReturnType<typeof setTimeout> | undefined;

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
    this.#send(encodeStartNextQuest());
  };

  readonly cancelQuest = (questId: number): void => {
    this.#send(encodeCancelQuest({ questId }));
  };

  readonly requestDailyTasks = (): void => {
    this.#send(encodeRequestDailyTasks());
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
    clearTimeout(this.#premiumTimer);
    this.#premiumTimer = setTimeout(() => {
      if (this.#progress.premiumTrackId === trackId) this.#progress.awaitPremium(undefined);
    }, PREMIUM_WAIT_MILLISECONDS);
    this.#send(encodeBuyPremium({ trackId }));
  };

  readonly requestTalentTracks = (): void => {
    for (const name of TALENT_TRACK_NAMES) this.#send(encodeRequestTalentTrack({ name }));
  };

  readonly checkCitizenship = (): void => {
    this.#send(encodeCheckTalentTrackLevel({ name: 'citizenship' }));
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

  #openDoor(encode: typeof encodeOpenCalendarDoor, { name }: Calendar, day: number): void {
    if (this.#progress.isOpeningDoor) return;
    this.#progress.awaitDoor(day);
    this.#send(encode({ calendarName: name, day }));
  }
}
