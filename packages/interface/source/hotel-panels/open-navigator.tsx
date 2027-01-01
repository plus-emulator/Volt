import { lazy } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenPanel } from './open-panel.tsx';

const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface OpenNavigatorProps {
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly panels: OpenPanels;
}

export const OpenNavigator = (props: OpenNavigatorProps) => (
  <OpenPanel opening={props.panels.openPanels().get('navigator')}>
    <NavigatorPanel
      controls={props.navigation}
      ownership={props.ownership}
      onCreate={() => props.panels.open('create-room')}
      onClose={() => props.panels.toggle('navigator')}
    />
  </OpenPanel>
);
