import {
  advanceTask,
  type Announcements,
  claimReward,
  countReadyRewards,
  type Progress,
  type ProgressNews,
} from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readRankingScope } from './ranking-scope.ts';
import {
  readDailyTask,
  readEarnings,
  readQuest,
  readQuestCategory,
  readRewardStatus,
  readRewardTrack,
  readTalentLevel,
} from './read-progress.ts';

export interface ProgressWorld {
  readonly announcements: Announcements;
  readonly progress: Progress;
}

const SUCCEEDED = 0;

const announce = ({ announcements }: ProgressWorld, news: ProgressNews, subject = ''): void =>
  announcements.add({ kind: 'progress', news, subject });

const nameQuest = ({ category, name }: PacketByKind['questStarted']['quest']): string => `quests.${category}.${name}`;

const countTrackRewards = ({ progress }: ProgressWorld, trackId: string): number => {
  const track = progress.rewardTracks.get(trackId);
  return track ? countReadyRewards(track) : 0;
};

const PROGRESS_PACKET_APPLIERS: PacketAppliers<ProgressWorld> = {
  achievementsListed: ({ progress }, { achievements }) => progress.listAchievements(achievements),
  achievementChanged: ({ progress }, { achievement }) => progress.changeAchievement(achievement),
  achievementScoreChanged: ({ progress }, { score }) => progress.changeAchievementScore(score),
  questsListed: ({ progress }, { quests }) => progress.listQuests(quests.map(readQuestCategory)),
  questStarted: ({ progress }, { quest }) => progress.startQuest(readQuest(quest)),
  questCancelled: (world, { isExpired, quest }) => {
    world.progress.cancelQuest();
    if (isExpired) announce(world, 'questEnded', nameQuest(quest));
  },
  questCompleted: ({ progress }, { quest }) => progress.finishQuest(readQuest(quest)),
  dailyTasksListed: ({ progress }, { tasks }) => progress.listDailyTasks(tasks.map(readDailyTask)),
  dailyTasksAdded: (world, { tasks }) => {
    world.progress.addDailyTasks(tasks.map(readDailyTask));
    for (const { code } of tasks) announce(world, 'bonusTaskAdded', `dailytask.${code}`);
  },
  dailyTaskChanged: (world, { id, progress, status }) => {
    const task = world.progress.dailyTasks.get(id);
    const rewardStatus = readRewardStatus(status);
    world.progress.changeDailyTask(id, { progress, rewardStatus });
    if (task?.rewardStatus === 'ahead' && rewardStatus === 'ready') {
      announce(world, 'taskFinished', `dailytask.${task.code}`);
    }
  },
  rewardTracksListed: ({ progress }, { tracks }) => progress.listRewardTracks(tracks.map(readRewardTrack)),
  trackTaskAdvanced: (world, { progress, taskId, trackId, trackPoints }) => {
    const readyBefore = countTrackRewards(world, trackId);
    world.progress.changeRewardTrack(trackId, (track) => ({
      points: trackPoints,
      tasks: advanceTask(track, taskId, progress),
    }));
    if (countTrackRewards(world, trackId) > readyBefore) announce(world, 'trackRewardReady', `reward_track.${trackId}`);
  },
  trackRewardClaimed: (world, { result, rewardId, trackId }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, (track) => ({ rewards: claimReward(track, rewardId) }));
    } else announce(world, 'claimRefused');
  },
  premiumBought: (world, { result, trackId, trackPoints }) => {
    if (result === SUCCEEDED) {
      world.progress.changeRewardTrack(trackId, () => ({ hasPremium: true, points: trackPoints }));
    } else announce(world, 'premiumRefused');
  },
  talentTrackListed: ({ progress }, { levels, name }) => progress.listTalentLevels(name, levels.map(readTalentLevel)),
  talentLevelReached: (world, { level, name }) =>
    announce(world, 'talentLevelReached', `talent.track.${name}.level.${level}`),
  calendarShown: ({ progress }, { missedDays, openedDays, ...calendar }) =>
    progress.showCalendar({ ...calendar, missedDays: new Set(missedDays), openedDays: new Set(openedDays) }),
  calendarDoorOpened: (world, { className, isOpened, productCode }) => {
    world.progress.finishDoor(isOpened);
    announce(world, isOpened ? 'doorOpened' : 'doorRefused', className || productCode);
  },
  badgeRankingListed: ({ progress }, { ownRank, players, ...scope }) =>
    progress.showBadgeRanking({ scope: readRankingScope(scope), players, ownRank }),
  earningsListed: ({ progress }, { earnings }) => progress.listEarnings(readEarnings(earnings)),
  earningsClaimed: (world, { isPaid }) => {
    if (!isPaid) announce(world, 'claimRefused');
  },
};

export const applyProgressPacket = <Kind extends keyof PacketByKind>(
  world: ProgressWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PROGRESS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
