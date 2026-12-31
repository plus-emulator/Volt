import { advanceTask, type Announcements, type Progress, type ProgressNews } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import {
  readAchievement,
  readDailyTask,
  readEarnings,
  readQuest,
  readRewardStatus,
  readRewardTrack,
} from './read-progress.ts';

export interface ProgressWorld {
  readonly announcements: Announcements;
  readonly progress: Progress;
}

export const announceProgress = ({ announcements }: ProgressWorld, news: ProgressNews): void =>
  announcements.add({ kind: 'progress', news });

export const applyProgressPacket = createApplier<ProgressWorld>({
  achievementChanged: ({ progress }, { achievement }) => progress.changeAchievement(readAchievement(achievement)),
  achievementScoreChanged: ({ progress }, { score }) => progress.changeAchievementScore(score),
  questStarted: ({ progress }, { quest }) => progress.startQuest(readQuest(quest)),
  questCancelled: ({ announcements, progress }, { isExpired }) => {
    progress.cancelQuest();
    if (isExpired) announcements.add({ kind: 'questExpired' });
  },
  questCompleted: ({ progress }, { canShowDialog, quest }) => progress.finishQuest(readQuest(quest), canShowDialog),
  dailyTasksListed: ({ progress }, { tasks }) => progress.listDailyTasks(tasks.map(readDailyTask)),
  dailyTasksAdded: (world, { tasks }) => {
    world.progress.addDailyTasks(tasks.map(readDailyTask));
    if (tasks[0]?.isBonus) announceProgress(world, { kind: 'bonusTaskAdded' });
  },
  dailyTaskChanged: (world, { id, progress, status }) => {
    const task = world.progress.dailyTasks.get(id);
    const rewardStatus = readRewardStatus(status);
    world.progress.changeDailyTask(id, { progress, rewardStatus });
    if (!task || task.rewardStatus === rewardStatus || rewardStatus === 'ahead') return;
    announceProgress(world, { kind: rewardStatus === 'ready' ? 'taskFinished' : 'taskClaimed' });
  },
  rewardTracksListed: ({ progress }, { tracks }) => progress.listRewardTracks(tracks.map(readRewardTrack)),
  trackTaskAdvanced: (world, { progress, taskId, trackId, trackPoints }) => {
    const pointsBefore = world.progress.rewardTracks.get(trackId)?.points ?? trackPoints;
    world.progress.changeRewardTrack(trackId, (track) => ({
      points: trackPoints,
      tasks: advanceTask(track, taskId, progress),
    }));
    const points = trackPoints - pointsBefore;
    const task = world.progress.rewardTracks.get(trackId)?.tasks.find(({ id }) => id === taskId);
    if (points > 0) announceProgress(world, { kind: 'trackPointsGained', points, trackId, task });
  },
  earningsListed: ({ progress }, { earnings }) => progress.listEarnings(readEarnings(earnings)),
  earningsClaimed: (world, { isPaid }) => {
    if (!isPaid) announceProgress(world, { kind: 'earningsRefused' });
  },
});
