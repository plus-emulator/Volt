import type { TrackTask } from '@volt/world';

export const isTaskComplete = ({ levels, progress }: TrackTask): boolean =>
  levels.every(({ goal }) => progress >= goal);

export const findTaskLevel = ({ levels, progress }: TrackTask): number => {
  const unfinished = levels.findIndex(({ goal }) => progress < goal);
  return unfinished === -1 ? levels.length - 1 : unfinished;
};
