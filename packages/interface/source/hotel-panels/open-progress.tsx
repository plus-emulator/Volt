import { type Component, For, lazy } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { OpenPanel } from './open-panel.tsx';
import { type PanelToggles, PROGRESS_NAMES, type ProgressName } from './panel-names.ts';

const CalendarPanel = lazy(() => import('../calendar-panel/calendar-panel.tsx'), { export: 'CalendarPanel' });
const ProgressMenu = lazy(() => import('../progress-menu/progress-menu.tsx'), { export: 'ProgressMenu' });

const PROGRESS_PANELS: Readonly<Record<ProgressName, Component<ProgressPanelProps>>> = {
  achievements: lazy(() => import('../achievement-panel/achievement-panel.tsx'), { export: 'AchievementPanel' }),
  quests: lazy(() => import('../quest-panel/quest-panel.tsx'), { export: 'QuestPanel' }),
  'daily-tasks': lazy(() => import('../daily-task-panel/daily-task-panel.tsx'), { export: 'DailyTaskPanel' }),
  'reward-tracks': lazy(() => import('../reward-track-panel/reward-track-panel.tsx'), { export: 'RewardTrackPanel' }),
  talents: lazy(() => import('../talent-panel/talent-panel.tsx'), { export: 'TalentPanel' }),
  'badge-ranking': lazy(() => import('../badge-ranking-panel/badge-ranking-panel.tsx'), {
    export: 'BadgeRankingPanel',
  }),
};

interface OpenProgressProps extends PanelToggles {
  readonly progress: ProgressControls;
  readonly profile: ProfileControls;
  readonly shop: CatalogueControls;
}

export const OpenProgress = (props: OpenProgressProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('progress')}>
      <ProgressMenu
        controls={props.progress}
        onOpenSection={(name, section) => props.onToggle(name, section)}
        onClose={() => props.onToggle('progress')}
      />
    </OpenPanel>
    <For each={PROGRESS_NAMES}>
      {(name) => {
        const ProgressPanel = PROGRESS_PANELS[name];
        return (
          <OpenPanel opening={props.openPanels.get(name)}>
            <ProgressPanel
              section={props.openPanels.get(name)?.section}
              controls={props.progress}
              links={props.shop.links}
              onOpenProfile={props.profile.open}
              onClose={() => props.onToggle(name)}
            />
          </OpenPanel>
        );
      }}
    </For>
    <OpenPanel opening={props.openPanels.get('calendar')}>
      <CalendarPanel controls={props.progress} onClose={() => props.onToggle('calendar')} />
    </OpenPanel>
  </>
);
