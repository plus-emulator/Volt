import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from '../panel-names.ts';

const SettingsPanel = lazy(() => import('../settings-panel/settings-panel.tsx'), { export: 'SettingsPanel' });

interface OpenSettingsProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'preferences' | 'safety'>;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenSettings = (props: OpenSettingsProps) => (
  <OpenPanel name="settings" opening={props.opening}>
    <SettingsPanel
      controls={props.controls.preferences}
      contributions={props.controls.contributions}
      safety={props.controls.safety}
      section={props.opening?.section}
      onClose={props.onClose}
    />
  </OpenPanel>
);
