import {
  encodeActivateQuest,
  encodeClaimOnlineGoalBadge,
  encodeFindTreasure,
  encodeLeaveQuest,
  encodeRequestCommunityGoal,
  encodeRequestDailyOffer,
  encodeRequestDailyQuest,
  encodeRequestHallOfFame,
  encodeRequestOnlineGoal,
  encodeRequestSeasonalQuests,
  encodeStartQuestCampaign,
  encodeVoteForSide,
} from '@volt/protocol/panel-packets.ts';
import type { HotelCampaigns } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

interface DailyQuestRequest {
  readonly isEasy: boolean;
  readonly index: number;
}

export class CampaignCommands {
  static readonly follow = createApplier<CampaignCommands>({
    communityVoteAnswered: (campaigns) => campaigns.requestCommunityGoal(),
    questStarted: (campaigns) => campaigns.#refreshQuests(),
    questCancelled: (campaigns) => campaigns.#refreshQuests(),
    questCompleted: (campaigns) => campaigns.#refreshQuests(),
  });
  readonly #campaigns: HotelCampaigns;
  readonly #send: PacketSender;
  #dailyQuestRequest: DailyQuestRequest | undefined;

  constructor(campaigns: HotelCampaigns, send: PacketSender) {
    this.#campaigns = campaigns;
    this.#send = send;
  }

  readonly requestCommunityGoal = (): void => this.#send(encodeRequestCommunityGoal());

  readonly requestHallOfFame = (goalCode: string): void => this.#send(encodeRequestHallOfFame({ goalCode }));

  readonly voteForSide = (side: 1 | 2): void => {
    this.#campaigns.answerVote(true);
    this.#send(encodeVoteForSide({ side }));
  };

  readonly requestOnlineGoal = (): void => this.#send(encodeRequestOnlineGoal());

  readonly claimOnlineGoalBadge = (): void => {
    this.#send(encodeClaimOnlineGoalBadge());
    this.requestOnlineGoal();
  };

  readonly requestDailyQuest = (isEasy: boolean, index: number): void => {
    this.#dailyQuestRequest = { isEasy, index };
    this.#send(encodeRequestDailyQuest({ isEasy, index }));
  };

  readonly activateQuest = (questId: number): void => this.#send(encodeActivateQuest({ questId }));

  readonly leaveQuest = (): void => this.#send(encodeLeaveQuest());

  readonly startQuestCampaign = (campaignName: string): void => this.#send(encodeStartQuestCampaign({ campaignName }));

  readonly requestSeasonalQuests = (): void => this.#send(encodeRequestSeasonalQuests());

  readonly requestDailyOffer = (): void => this.#send(encodeRequestDailyOffer());

  readonly findTreasure = (huntName: string, code: string): void => this.#send(encodeFindTreasure({ huntName, code }));

  #refreshQuests(): void {
    if (this.#dailyQuestRequest) this.#send(encodeRequestDailyQuest(this.#dailyQuestRequest));
    if (this.#campaigns.seasonalQuests) this.requestSeasonalQuests();
  }
}
