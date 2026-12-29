import { lazy } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { OpenedPanel } from './opened-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const ProgressPanel = lazy(() => import('../progress-panel/progress-panel.tsx'), { export: 'ProgressPanel' });

interface OpenProgressProps {
  readonly progress: ProgressControls;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenProgress = (props: OpenProgressProps) => (
  <OpenedPanel opening={props.opening}>
    <ProgressPanel
      controls={props.progress}
      loadPortrait={props.view.loadPortrait}
      wantedSection={props.opening?.section}
      onOpenProfile={props.profile.open}
      onClose={props.onClose}
    />
  </OpenedPanel>
);
