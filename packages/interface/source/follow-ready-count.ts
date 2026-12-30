import { countReady, type Progress } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';

export const followReadyCount = (progress: Progress): Accessor<number> =>
  followSource(progress, (source) => {
    const { calendar, dailyTasks, rewardTracks } = countReady(source);
    return calendar + dailyTasks + rewardTracks;
  });
