import { countReadyRewards, type Progress } from '@volt/world';
import type { ProgressName } from '../hotel-panels/panel-names.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface MenuEntry {
  readonly title: WindowTextKey;
  readonly window: ProgressName;
  readonly trackId?: string;
  readonly icon: string;
  readonly count: number;
}

const INTRODUCTION = 'introduction';

export const listMenuEntries = (
  rewardTracks: Progress['rewardTracks'],
  readyTaskCount: number,
  { hasDailyTasks, hasQuests }: Pick<ProgressControls, 'hasDailyTasks' | 'hasQuests'>,
): readonly MenuEntry[] => {
  const introduction = rewardTracks.get(INTRODUCTION);
  const describeTrack = (title: WindowTextKey, trackId: string, count: number): MenuEntry => ({
    title,
    window: 'reward-tracks',
    trackId,
    icon: INTRODUCTION,
    count,
  });
  const dailyTasks: MenuEntry = {
    title: 'widget.progmenu.dailytasks',
    window: 'daily-tasks',
    icon: 'daily-tasks',
    count: readyTaskCount,
  };
  const quests: MenuEntry = { title: 'widget.progmenu.quests', window: 'quests', icon: 'quests', count: 0 };
  return [
    ...(hasDailyTasks ? [dailyTasks] : []),
    ...(hasQuests ? [quests] : []),
    { title: 'widget.progmenu.achievements', window: 'achievements', icon: 'achievements', count: 0 },
    { title: 'widget.progmenu.leaderboards', window: 'badge-ranking', icon: 'badge-ranking', count: 0 },
    describeTrack('widget.progmenu.introduction', INTRODUCTION, introduction ? countReadyRewards(introduction) : 0),
    ...[...rewardTracks.values()]
      .filter(({ id }) => id !== INTRODUCTION)
      .map((track) => describeTrack(`widget.progmenu.rewardtrack.${track.id}`, track.id, countReadyRewards(track))),
  ];
};
