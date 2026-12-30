import { countReady, countReadyRewards, type Progress } from '@volt/world';
import type { ProgressName } from '../hotel-panels/panel-names.ts';
import type { ProgressControls } from '../progress-controls.ts';

interface MenuEntry {
  readonly name: string;
  readonly window: ProgressName;
  readonly trackId?: string;
  readonly icon: string;
  readonly count: number;
}

const INTRODUCTION = 'introduction';

export const listMenuEntries = (
  progress: Progress,
  { hasDailyTasks, hasQuests }: Pick<ProgressControls, 'hasDailyTasks' | 'hasQuests'>,
): readonly MenuEntry[] => {
  const { rewardTracks } = progress;
  const introduction = rewardTracks.get(INTRODUCTION);
  const describeTrack = (name: string, trackId: string, count: number): MenuEntry => ({
    name,
    window: 'reward-tracks',
    trackId,
    icon: INTRODUCTION,
    count,
  });
  const dailyTasks: MenuEntry = {
    name: 'dailytasks',
    window: 'daily-tasks',
    icon: 'daily-tasks',
    count: countReady(progress).dailyTasks,
  };
  const quests: MenuEntry = { name: 'quests', window: 'quests', icon: 'quests', count: 0 };
  return [
    ...(hasDailyTasks ? [dailyTasks] : []),
    ...(hasQuests ? [quests] : []),
    { name: 'achievements', window: 'achievements', icon: 'achievements', count: 0 },
    { name: 'leaderboards', window: 'badge-ranking', icon: 'badge-ranking', count: 0 },
    describeTrack(INTRODUCTION, INTRODUCTION, introduction ? countReadyRewards(introduction) : 0),
    ...[...rewardTracks.values()]
      .filter(({ id }) => id !== INTRODUCTION)
      .map((track) => describeTrack(`rewardtrack.${track.id}`, track.id, countReadyRewards(track))),
  ];
};
