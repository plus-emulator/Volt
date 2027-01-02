import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from '../panel-names.ts';

const LicensesPanel = lazy(() => import('../licenses-panel/licenses-panel.tsx'), { export: 'LicensesPanel' });
const HabboWay = lazy(() => import('../help-booklet/habbo-way.tsx'), { export: 'HabboWay' });
const OwnReportsWindow = lazy(() => import('../own-reports/own-reports-window.tsx'), { export: 'OwnReportsWindow' });
const OwnSanctionsWindow = lazy(() => import('../own-sanctions/own-sanctions-window.tsx'), {
  export: 'OwnSanctionsWindow',
});
const SafetyBooklet = lazy(() => import('../help-booklet/safety-booklet.tsx'), { export: 'SafetyBooklet' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface OpenHelpProps extends PanelToggles {
  readonly controls: Pick<HotelControls, 'contributions' | 'guides' | 'links' | 'locateImage' | 'player' | 'safety'>;
}

export const OpenHelp = (props: OpenHelpProps) => (
  <>
    <OpenPanel name="safety" opening={props.openPanels.get('safety')}>
      <SafetyPanel
        controls={props.controls}
        onOpen={(name) => {
          props.onToggle('safety');
          if (!props.openPanels.has(name)) props.onToggle(name);
        }}
        onClose={() => props.onToggle('safety')}
      />
    </OpenPanel>
    <OpenPanel name="safety-booklet" opening={props.openPanels.get('safety-booklet')}>
      <SafetyBooklet controls={props.controls} onClose={() => props.onToggle('safety-booklet')} />
    </OpenPanel>
    <OpenPanel name="habbo-way" opening={props.openPanels.get('habbo-way')}>
      <HabboWay controls={props.controls} onClose={() => props.onToggle('habbo-way')} />
    </OpenPanel>
    <OpenPanel name="own-reports" opening={props.openPanels.get('own-reports')}>
      <OwnReportsWindow controls={props.controls} onClose={() => props.onToggle('own-reports')} />
    </OpenPanel>
    <OpenPanel name="own-sanctions" opening={props.openPanels.get('own-sanctions')}>
      <OwnSanctionsWindow controls={props.controls.safety} onClose={() => props.onToggle('own-sanctions')} />
    </OpenPanel>
    <OpenPanel name="licenses" opening={props.openPanels.get('licenses')}>
      <LicensesPanel loadLicenses={props.controls.safety.loadLicenses} onClose={() => props.onToggle('licenses')} />
    </OpenPanel>
  </>
);
