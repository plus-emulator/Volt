import { listDoors } from './calendar.ts';
import type { Progress } from './progress.ts';
import { countReadyRewards } from './reward-track.ts';

export interface ReadyCounts {
  readonly dailyTasks: number;
  readonly rewardTracks: number;
  readonly calendar: number;
  readonly earnings: number;
}

export const countReady = ({ calendar, dailyTasks, earnings, rewardTracks }: Progress): ReadyCounts => ({
  dailyTasks: [...dailyTasks.values()].filter(({ rewardStatus }) => rewardStatus === 'ready').length,
  rewardTracks: rewardTracks.values().reduce((count, track) => count + countReadyRewards(track), 0),
  calendar: calendar ? listDoors(calendar).filter((status) => status === 'ready').length : 0,
  earnings: earnings?.length ?? 0,
});
