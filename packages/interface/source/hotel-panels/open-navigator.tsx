import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenPanel } from './open-panel.tsx';

const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface OpenNavigatorProps {
  readonly controls: HotelControls;
  readonly panels: OpenPanels;
}

export const OpenNavigator = (props: OpenNavigatorProps) => (
  <OpenPanel opening={props.panels.openPanels().get('navigator')}>
    <NavigatorPanel
      controls={props.controls.navigation}
      ownership={props.controls.ownership}
      onCreate={() => props.panels.open('create-room')}
      onClose={() => props.panels.toggle('navigator')}
    />
  </OpenPanel>
);
