import { countReady, type Progress } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';

interface ProgressCountProps {
  readonly progress: Progress;
}

export const ProgressCount = (props: ProgressCountProps) => {
  const readyCount = followSource(props.progress, (progress) => {
    const { calendar, dailyTasks, earnings, rewardTracks } = countReady(progress);
    return calendar + dailyTasks + earnings + rewardTracks;
  });
  return <CountBadge count={readyCount()} label="rewards to claim" />;
};
