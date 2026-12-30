import { claimReward } from '@volt/world';
import { announceProgress, type ProgressWorld } from './apply-progress-packet.ts';
import { keepImagePath } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { RANKED_PLAYERS_PER_PAGE } from './progress-commands.ts';
import { readRankingScope } from './ranking-scope.ts';
import { readCalendar } from './read-calendar.ts';
import { readQuestCategory, readTalentLevel } from './read-progress.ts';

const SUCCEEDED = 0;
const REWARD_REFUSALS: ReadonlyMap<number, number> = new Map([
  [2, 5],
  [3, 8],
  [4, 6],
]);
const PREMIUM_REFUSALS: ReadonlyMap<number, number> = new Map([[6, 5]]);
const REWARD_FAILED = 7;
const PREMIUM_FAILED = 9;

export const applyProgressPanelPacket = createPanelApplier<ProgressWorld>({
  achievementsListed: ({ progress }, { achievements }) => progress.listAchievements(achievements),
  questsListed: ({ progress }, { quests }) => progress.listQuests(quests.map(readQuestCategory)),
  trackRewardClaimed: (world, { result, rewardId, trackId }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, (track) => ({ rewards: claimReward(track, rewardId) }));
    } else announceProgress(world, { kind: 'rewardRefused', reason: REWARD_REFUSALS.get(result) ?? REWARD_FAILED });
  },
  premiumBought: (world, { result, trackId, trackPoints }) => {
    world.progress.awaitPremium(undefined);
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, () => ({ hasPremium: true, points: trackPoints }));
    } else announceProgress(world, { kind: 'premiumRefused', reason: PREMIUM_REFUSALS.get(result) ?? PREMIUM_FAILED });
  },
  talentTrackListed: ({ progress }, { levels, name }) => progress.listTalentLevels(name, levels.map(readTalentLevel)),
  talentLevelReached: (world, { name }) => announceProgress(world, { kind: 'talentLevelReached', trackName: name }),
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
