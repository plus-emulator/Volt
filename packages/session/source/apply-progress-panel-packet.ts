import { claimReward, type Purse, TALENT_TRACK_NAMES } from '@volt/world';
import { announceProgress, type ProgressWorld } from './apply-progress-packet.ts';
import { keepImagePath } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { RANKED_PLAYERS_PER_PAGE } from './progress-commands.ts';
import { readRankingScope } from './ranking-scope.ts';
import { readCalendar } from './read-calendar.ts';
import { readAchievement, readQuestCategory, readTalentLevel } from './read-progress.ts';

const SUCCEEDED = 0;
const REWARD_REFUSALS: ReadonlyMap<number, number> = new Map([
  [2, 5],
  [3, 8],
  [4, 6],
]);
const REWARD_FAILED = 7;
const NOT_ENOUGH_CURRENCY = 5;
const ALREADY_PREMIUM = 6;
const PREMIUM_OWNED = 5;
const CREDITS_SHORT = 7;
const DIAMONDS_SHORT = 8;
const PREMIUM_FAILED = 9;

interface PremiumWorld extends ProgressWorld {
  readonly purse: Purse;
}

const findPremiumRefusal = ({ progress, purse }: PremiumWorld, trackId: string, result: number): number => {
  if (result === ALREADY_PREMIUM) return PREMIUM_OWNED;
  if (result !== NOT_ENOUGH_CURRENCY) return PREMIUM_FAILED;
  const offer = progress.rewardTracks.get(trackId)?.premiumOffer;
  return offer && purse.credits < offer.credits ? CREDITS_SHORT : DIAMONDS_SHORT;
};

export const applyProgressPanelPacket = createPanelApplier<PremiumWorld>({
  achievementsListed: ({ progress }, { achievements }) => progress.listAchievements(achievements.map(readAchievement)),
  questsListed: ({ progress }, { quests }) => progress.listQuests(quests.map(readQuestCategory)),
  trackRewardClaimed: (world, { result, rewardId, trackId }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, (track) => ({ rewards: claimReward(track, rewardId) }));
      const claimed = world.progress.rewardTracks.get(trackId)?.rewards.find(({ id }) => id === rewardId);
      announceProgress(world, { kind: 'rewardClaimed', isPremium: claimed?.isPremium === true });
    } else announceProgress(world, { kind: 'rewardRefused', reason: REWARD_REFUSALS.get(result) ?? REWARD_FAILED });
  },
  premiumBought: (world, { result, trackId, trackPoints }) => {
    if (world.progress.premiumTrackId === trackId) world.progress.awaitPremium(undefined);
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, () => ({ hasPremium: true, points: trackPoints }));
      announceProgress(world, { kind: 'premiumBought' });
    } else announceProgress(world, { kind: 'premiumRefused', reason: findPremiumRefusal(world, trackId, result) });
  },
  talentTrackListed: ({ progress }, { levels, name }) => progress.listTalentLevels(name, levels.map(readTalentLevel)),
  talentLevelReached: ({ progress }, { name, ...reached }) => {
    const trackName = TALENT_TRACK_NAMES.find((known) => known === name);
    const isPartOfCitizenship = trackName === 'helper' && reached.level === 1;
    if (trackName && !isPartOfCitizenship) progress.reachLevel({ ...reached, trackName });
  },
  talentTrackLevelChecked: ({ progress }, { highestLevel, level, name }) => {
    if (name === 'citizenship') progress.showCitizenshipStanding({ level, highestLevel });
  },
  calendarShown: ({ progress }, packet) => progress.showCalendar(readCalendar(packet)),
  calendarDoorOpened: ({ progress }, { className, image, isOpened, productCode }) => {
    if (isOpened) progress.openDoor({ className: className || productCode, imagePath: keepImagePath(image) });
    else progress.refuseDoor();
  },
  badgeRankingListed: ({ progress }, { ownRank, page, playerCount, players, ...scope }) =>
    progress.showBadgeRanking({
      scope: readRankingScope(scope),
      players: players.slice(0, RANKED_PLAYERS_PER_PAGE),
      ownRank,
      page,
      pageSize: RANKED_PLAYERS_PER_PAGE,
      playerCount,
    }),
});
