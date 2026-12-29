import { lazy, Loading, Show } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';

const ProgressPanel = lazy(() => import('../progress-panel/progress-panel.tsx'), { export: 'ProgressPanel' });

interface OpenProgressProps {
  readonly progress: ProgressControls;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly isOpen: boolean;
  readonly wantedSection: string | undefined;
  readonly onClose: () => void;
}

export const OpenProgress = (props: OpenProgressProps) => (
  <Loading>
    <Show when={props.isOpen}>
      <ProgressPanel
        controls={props.progress}
        loadPortrait={props.view.loadPortrait}
        wantedSection={props.wantedSection}
        onOpenProfile={props.profile.open}
        onClose={props.onClose}
      />
    </Show>
  </Loading>
);
