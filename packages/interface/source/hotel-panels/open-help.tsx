import type { Player } from '@volt/world';
import { lazy } from 'solid-js';
import type { SafetyControls } from '../safety-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const LicensesPanel = lazy(() => import('../licenses-panel/licenses-panel.tsx'), { export: 'LicensesPanel' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface OpenHelpProps extends PanelToggles {
  readonly player: Player;
  readonly safety: SafetyControls;
}

export const OpenHelp = (props: OpenHelpProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('safety')}>
      <SafetyPanel
        controls={props.safety}
        player={props.player}
        onOpenLicenses={() => {
          props.onToggle('safety');
          props.onToggle('licenses');
        }}
        onClose={() => props.onToggle('safety')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('licenses')}>
      <LicensesPanel loadLicenses={props.safety.loadLicenses} onClose={() => props.onToggle('licenses')} />
    </OpenPanel>
  </>
);
