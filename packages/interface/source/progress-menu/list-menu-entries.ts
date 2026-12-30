import { countReady, countReadyRewards, type Progress } from '@volt/world';

interface MenuEntry {
  readonly name: string;
  readonly section: string;
  readonly icon: string;
  readonly count: number;
}

const INTRODUCTION = 'introduction';

export const listMenuEntries = (progress: Progress): readonly MenuEntry[] => {
  const { rewardTracks } = progress;
  const introduction = rewardTracks.get(INTRODUCTION);
  const describeTrack = (name: string, count: number): MenuEntry => ({
    name,
    section: 'reward-tracks',
    icon: INTRODUCTION,
    count,
  });
  return [
    { name: 'dailytasks', section: 'daily-tasks', icon: 'daily-tasks', count: countReady(progress).dailyTasks },
    { name: 'quests', section: 'quests', icon: 'quests', count: 0 },
    { name: 'achievements', section: 'achievements', icon: 'achievements', count: 0 },
    { name: 'leaderboards', section: 'badge-ranking', icon: 'badge-ranking', count: 0 },
    describeTrack(INTRODUCTION, introduction ? countReadyRewards(introduction) : 0),
    ...[...rewardTracks.values()]
      .filter(({ id }) => id !== INTRODUCTION)
      .map((track) => describeTrack(`rewardtrack.${track.id}`, countReadyRewards(track))),
  ];
};
