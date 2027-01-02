import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenPanel } from './open-panel.tsx';

const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface OpenNavigatorProps {
  readonly controls: Pick<
    HotelControls,
    | 'campaigns'
    | 'contributions'
    | 'groups'
    | 'links'
    | 'locateImage'
    | 'navigator'
    | 'openHelpPage'
    | 'ownership'
    | 'player'
    | 'profile'
  >;
  readonly panels: OpenPanels;
}

export const OpenNavigator = (props: OpenNavigatorProps) => (
  <OpenPanel name="navigator" opening={props.panels.openPanels.get('navigator')}>
    <NavigatorPanel
      controls={props.controls}
      onCreate={() => props.panels.open('create-room')}
      onClose={() => props.panels.toggle('navigator')}
    />
  </OpenPanel>
);
