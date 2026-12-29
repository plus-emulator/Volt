import { advanceTask, type Announcements, countReadyRewards, type Progress, type ProgressNews } from '@volt/world';
import { createApplier, type PacketByKind } from './packet-appliers.ts';
import { readDailyTask, readEarnings, readQuest, readRewardStatus, readRewardTrack } from './read-progress.ts';

export interface ProgressWorld {
  readonly announcements: Announcements;
  readonly progress: Progress;
}

export const announceProgress = ({ announcements }: ProgressWorld, news: ProgressNews, subject = ''): void =>
  announcements.add({ kind: 'progress', news, subject });

const nameQuest = ({ category, name }: PacketByKind['questStarted']['quest']): string => `quests.${category}.${name}`;

const countTrackRewards = ({ progress }: ProgressWorld, trackId: string): number => {
  const track = progress.rewardTracks.get(trackId);
  return track ? countReadyRewards(track) : 0;
};

export const applyProgressPacket = createApplier<ProgressWorld>({
  achievementChanged: ({ progress }, { achievement }) => progress.changeAchievement(achievement),
  achievementScoreChanged: ({ progress }, { score }) => progress.changeAchievementScore(score),
  questStarted: ({ progress }, { quest }) => progress.startQuest(readQuest(quest)),
  questCancelled: (world, { isExpired, quest }) => {
    world.progress.cancelQuest();
    if (isExpired) announceProgress(world, 'questEnded', nameQuest(quest));
  },
  questCompleted: ({ progress }, { quest }) => progress.finishQuest(readQuest(quest)),
  dailyTasksListed: ({ progress }, { tasks }) => progress.listDailyTasks(tasks.map(readDailyTask)),
  dailyTasksAdded: (world, { tasks }) => {
    world.progress.addDailyTasks(tasks.map(readDailyTask));
    for (const { code } of tasks) announceProgress(world, 'bonusTaskAdded', `dailytask.${code}`);
  },
  dailyTaskChanged: (world, { id, progress, status }) => {
    const task = world.progress.dailyTasks.get(id);
    const rewardStatus = readRewardStatus(status);
    world.progress.changeDailyTask(id, { progress, rewardStatus });
    if (task?.rewardStatus === 'ahead' && rewardStatus === 'ready') {
      announceProgress(world, 'taskFinished', `dailytask.${task.code}`);
    }
  },
  rewardTracksListed: ({ progress }, { tracks }) => progress.listRewardTracks(tracks.map(readRewardTrack)),
  trackTaskAdvanced: (world, { progress, taskId, trackId, trackPoints }) => {
    const readyBefore = countTrackRewards(world, trackId);
    world.progress.changeRewardTrack(trackId, (track) => ({
      points: trackPoints,
      tasks: advanceTask(track, taskId, progress),
    }));
    if (countTrackRewards(world, trackId) > readyBefore) {
      announceProgress(world, 'trackRewardReady', `reward_track.${trackId}`);
    }
  },
  earningsListed: ({ progress }, { earnings }) => progress.listEarnings(readEarnings(earnings)),
  earningsClaimed: (world, { isPaid }) => {
    if (!isPaid) announceProgress(world, 'claimRefused');
  },
});
