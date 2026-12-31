import { For, lazy } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import { type PanelToggles, PROGRESS_NAMES } from './panel-names.ts';

const CalendarPanel = lazy(() => import('../calendar-panel/calendar-panel.tsx'), { export: 'CalendarPanel' });
const ProgressMenu = lazy(() => import('../progress-menu/progress-menu.tsx'), { export: 'ProgressMenu' });
const ProgressWindow = lazy(() => import('../progress-panel/progress-window.tsx'), { export: 'ProgressWindow' });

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
      {(name) => (
        <OpenPanel opening={props.openPanels.get(name)}>
          <ProgressWindow
            name={name}
            section={props.openPanels.get(name)?.section}
            controls={props.progress}
            links={props.shop.links}
            onOpenProfile={props.profile.open}
            onClose={() => props.onToggle(name)}
          />
        </OpenPanel>
      )}
    </For>
    <OpenPanel opening={props.openPanels.get('calendar')}>
      <CalendarPanel controls={props.progress} onClose={() => props.onToggle('calendar')} />
    </OpenPanel>
  </>
);
