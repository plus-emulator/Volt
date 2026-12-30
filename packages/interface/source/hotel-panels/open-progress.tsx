import { lazy } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const ProgressPanel = lazy(() => import('../progress-panel/progress-panel.tsx'), { export: 'ProgressPanel' });

interface OpenProgressProps {
  readonly progress: ProgressControls;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly opening: PanelOpening | undefined;
  readonly onOpenCalendar: () => void;
  readonly onClose: () => void;
}

export const OpenProgress = (props: OpenProgressProps) => (
  <OpenPanel opening={props.opening}>
    <ProgressPanel
      controls={props.progress}
      wantedSection={props.opening?.section}
      onOpenProfile={props.profile.open}
      onOpenCalendar={props.onOpenCalendar}
      onClose={props.onClose}
    />
  </OpenPanel>
);
