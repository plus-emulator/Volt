import { lazy } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const CalendarPanel = lazy(() => import('../calendar-panel/calendar-panel.tsx'), { export: 'CalendarPanel' });
const ProgressMenu = lazy(() => import('../progress-menu/progress-menu.tsx'), { export: 'ProgressMenu' });
const ProgressPanel = lazy(() => import('../progress-panel/progress-panel.tsx'), { export: 'ProgressPanel' });

interface OpenProgressProps extends PanelToggles {
  readonly progress: ProgressControls;
  readonly profile: ProfileControls;
}

export const OpenProgress = (props: OpenProgressProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('progress')}>
      <ProgressMenu
        controls={props.progress}
        onOpenSection={(section) => props.onToggle('progress-window', section)}
        onClose={() => props.onToggle('progress')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('progress-window')}>
      <ProgressPanel
        controls={props.progress}
        wantedSection={props.openPanels.get('progress-window')?.section}
        onOpenProfile={props.profile.open}
        onOpenCalendar={() => {
          if (!props.openPanels.has('calendar')) props.onToggle('calendar');
        }}
        onClose={() => props.onToggle('progress-window')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('calendar')}>
      <CalendarPanel controls={props.progress} onClose={() => props.onToggle('calendar')} />
    </OpenPanel>
  </>
);
