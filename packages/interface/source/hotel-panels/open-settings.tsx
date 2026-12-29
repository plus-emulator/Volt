import { lazy } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { OpenedPanel } from './opened-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const SettingsPanel = lazy(() => import('../settings-panel/settings-panel.tsx'), { export: 'SettingsPanel' });

interface OpenSettingsProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenSettings = (props: OpenSettingsProps) => (
  <OpenedPanel opening={props.opening}>
    <SettingsPanel
      controls={props.controls}
      contributions={props.contributions}
      section={props.opening?.section}
      onClose={props.onClose}
    />
  </OpenedPanel>
);
