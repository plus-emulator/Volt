import type { HotelCampaigns, OnlineGoal } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { keepImageName } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readCatalogueOffer } from './read-catalogue-offer.ts';
import { readQuest } from './read-progress.ts';

const ONLINE_GOAL_STAGES: ReadonlyMap<number, OnlineGoal['stage']> = new Map([
  [1, 'running'],
  [2, 'claimable'],
  [3, 'claimed'],
]);

export const applyCampaignsPacket = createPanelApplier<HotelCampaigns>({
  communityGoalShown: (campaigns, { code, secondsLeft, ...goal }) =>
    campaigns.showCommunityGoal({ ...goal, code: keepImageName(code), endsAt: addSeconds(Date.now(), secondsLeft) }),
  communityVoteAnswered: (campaigns, { isCounted }) => campaigns.answerVote(isCounted),
  hallOfFameShown: (campaigns, hallOfFame) => campaigns.showHallOfFame(hallOfFame),
  onlineGoalShown: (campaigns, { playersNeeded, playersOnline, state }) => {
    const stage = ONLINE_GOAL_STAGES.get(state);
    campaigns.showOnlineGoal(stage && { stage, playersNeeded, playersOnline });
  },
  dailyQuestShown: (campaigns, { offer }) =>
    campaigns.offerDailyQuest({
      quest: offer && readQuest(offer.quest),
      easyCount: offer?.easyCount ?? 0,
      hardCount: offer?.hardCount ?? 0,
    }),
  seasonalQuestsListed: (campaigns, { quests }) => campaigns.listSeasonalQuests(quests.map(readQuest)),
  dailyOfferShown: (campaigns, { offer, pageId }) =>
    campaigns.showDailyShopOffer({ pageId, offer: readCatalogueOffer(offer) }),
});
