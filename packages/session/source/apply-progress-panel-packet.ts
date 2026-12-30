import { claimReward } from '@volt/world';
import { announceProgress, type ProgressWorld } from './apply-progress-packet.ts';
import { keepImagePath } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readRankingScope } from './ranking-scope.ts';
import { readQuestCategory, readTalentLevel } from './read-progress.ts';

const SUCCEEDED = 0;

export const applyProgressPanelPacket = createPanelApplier<ProgressWorld>({
  achievementsListed: ({ progress }, { achievements }) => progress.listAchievements(achievements),
  questsListed: ({ progress }, { quests }) => progress.listQuests(quests.map(readQuestCategory)),
  trackRewardClaimed: (world, { result, rewardId, trackId }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, (track) => ({ rewards: claimReward(track, rewardId) }));
    } else announceProgress(world, 'claimRefused');
  },
  premiumBought: (world, { result, trackId, trackPoints }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, () => ({ hasPremium: true, points: trackPoints }));
    } else announceProgress(world, 'premiumRefused');
  },
  talentTrackListed: ({ progress }, { levels, name }) => progress.listTalentLevels(name, levels.map(readTalentLevel)),
  talentLevelReached: (world, { level, name }) =>
    announceProgress(world, 'talentLevelReached', `talent.track.${name}.level.${level}`),
  calendarShown: ({ progress }, { missedDays, openedDays, ...calendar }) =>
    progress.showCalendar({ ...calendar, missedDays: new Set(missedDays), openedDays: new Set(openedDays) }),
  calendarDoorOpened: ({ progress }, { className, image, isOpened, productCode }) => {
    if (isOpened) progress.openDoor({ className: className || productCode, imagePath: keepImagePath(image) });
    else progress.refuseDoor();
  },
  badgeRankingListed: ({ progress }, { ownRank, players, ...scope }) =>
    progress.showBadgeRanking({ scope: readRankingScope(scope), players, ownRank }),
});
