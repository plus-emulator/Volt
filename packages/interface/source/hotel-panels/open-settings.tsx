import { lazy, Loading, Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { SwitchSetting } from '../contributions.ts';
import type { PreferenceControls } from '../preference-controls.ts';

const SettingsPanel = lazy(() => import('../settings-panel/settings-panel.tsx'), { export: 'SettingsPanel' });

interface OpenSettingsProps {
  readonly controls: PreferenceControls;
  readonly settings: ContributionList<SwitchSetting>;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenSettings = (props: OpenSettingsProps) => (
  <Loading>
    <Show when={props.isOpen}>
      <SettingsPanel controls={props.controls} settings={props.settings} onClose={props.onClose} />
    </Show>
  </Loading>
);
