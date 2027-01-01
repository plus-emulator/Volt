import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const LicensesPanel = lazy(() => import('../licenses-panel/licenses-panel.tsx'), { export: 'LicensesPanel' });
const HabboWay = lazy(() => import('../help-booklet/habbo-way.tsx'), { export: 'HabboWay' });
const OwnReportsWindow = lazy(() => import('../own-reports/own-reports-window.tsx'), { export: 'OwnReportsWindow' });
const SafetyBooklet = lazy(() => import('../help-booklet/safety-booklet.tsx'), { export: 'SafetyBooklet' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface OpenHelpProps extends PanelToggles {
  readonly controls: HotelControls;
}

export const OpenHelp = (props: OpenHelpProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('safety')}>
      <SafetyPanel
        controls={props.controls.safety}
        player={props.controls.player}
        onOpen={(name) => {
          props.onToggle('safety');
          if (!props.openPanels.has(name)) props.onToggle(name);
        }}
        onClose={() => props.onToggle('safety')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('safety-booklet')}>
      <SafetyBooklet controls={props.controls.safety} onClose={() => props.onToggle('safety-booklet')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('habbo-way')}>
      <HabboWay controls={props.controls.safety} onClose={() => props.onToggle('habbo-way')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('own-reports')}>
      <OwnReportsWindow controls={props.controls.safety} onClose={() => props.onToggle('own-reports')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('licenses')}>
      <LicensesPanel loadLicenses={props.controls.safety.loadLicenses} onClose={() => props.onToggle('licenses')} />
    </OpenPanel>
  </>
);
