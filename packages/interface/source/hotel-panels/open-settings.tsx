import { lazy, Loading, Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { PreferenceControls } from '../preference-controls.ts';

const SettingsPanel = lazy(() => import('../settings-panel/settings-panel.tsx'), { export: 'SettingsPanel' });

interface OpenSettingsProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenSettings = (props: OpenSettingsProps) => (
  <Loading>
    <Show when={props.isOpen}>
      <SettingsPanel controls={props.controls} contributions={props.contributions} onClose={props.onClose} />
    </Show>
  </Loading>
);
