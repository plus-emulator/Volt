import type { CatalogueOffer } from './catalogue.ts';
import type { Quest } from './quest.ts';
import { Subscribable } from './subscribable.ts';

export interface CommunityGoal {
  readonly code: string;
  readonly isExpired: boolean;
  readonly ownScore: number;
  readonly ownRank: number;
  readonly total: number;
  readonly level: number;
  readonly scoreToNextLevel: number;
  readonly percentToNextLevel: number;
  readonly endsAt: number;
  readonly winnerCounts: readonly number[];
}

export interface HallOfFamePlayer {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly rank: number;
  readonly score: number;
}

export interface HallOfFame {
  readonly goalCode: string;
  readonly players: readonly HallOfFamePlayer[];
}

export interface OnlineGoal {
  readonly stage: 'running' | 'claimable' | 'claimed';
  readonly playersOnline: number;
  readonly playersNeeded: number;
}

export interface DailyQuestOffer {
  readonly quest: Quest | undefined;
  readonly easyCount: number;
  readonly hardCount: number;
}

export interface DailyShopOffer {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
}

export class HotelCampaigns extends Subscribable {
  #isFirstLoginOfDay = false;
  #communityGoal: CommunityGoal | undefined;
  #hasVoted = false;
  #hallOfFame: HallOfFame | undefined;
  #onlineGoal: OnlineGoal | undefined;
  #dailyQuest: DailyQuestOffer | undefined;
  #seasonalQuests: readonly Quest[] | undefined;
  #dailyShopOffer: DailyShopOffer | undefined;

  get isFirstLoginOfDay(): boolean {
    return this.#isFirstLoginOfDay;
  }

  get communityGoal(): CommunityGoal | undefined {
    return this.#communityGoal;
  }

  get hasVoted(): boolean {
    return this.#hasVoted;
  }

  get hallOfFame(): HallOfFame | undefined {
    return this.#hallOfFame;
  }

  get onlineGoal(): OnlineGoal | undefined {
    return this.#onlineGoal;
  }

  get dailyQuest(): DailyQuestOffer | undefined {
    return this.#dailyQuest;
  }

  get seasonalQuests(): readonly Quest[] | undefined {
    return this.#seasonalQuests;
  }

  get dailyShopOffer(): DailyShopOffer | undefined {
    return this.#dailyShopOffer;
  }

  noteLogin(isFirstOfDay: boolean): void {
    this.#isFirstLoginOfDay = isFirstOfDay;
    this.announce();
  }

  showCommunityGoal(communityGoal: CommunityGoal): void {
    if (this.#communityGoal?.code !== communityGoal.code) this.#hasVoted = false;
    this.#communityGoal = communityGoal;
    this.announce();
  }

  answerVote(isCounted: boolean): void {
    this.#hasVoted = isCounted;
    this.announce();
  }

  showHallOfFame(hallOfFame: HallOfFame): void {
    this.#hallOfFame = hallOfFame;
    this.announce();
  }

  showOnlineGoal(onlineGoal: OnlineGoal | undefined): void {
    this.#onlineGoal = onlineGoal;
    this.announce();
  }

  offerDailyQuest(dailyQuest: DailyQuestOffer): void {
    this.#dailyQuest = dailyQuest;
    this.announce();
  }

  listSeasonalQuests(quests: readonly Quest[]): void {
    this.#seasonalQuests = quests.toSorted((one, other) => one.order - other.order);
    this.announce();
  }

  showDailyShopOffer(dailyShopOffer: DailyShopOffer): void {
    this.#dailyShopOffer = dailyShopOffer;
    this.announce();
  }
}
