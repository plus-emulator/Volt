import { lazy, Loading, Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { SwitchSetting } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { PanelName } from './panel-buttons.tsx';

const SettingsPanel = lazy(() => import('../settings-panel/settings-panel.tsx'), { export: 'SettingsPanel' });

interface SettingsProps {
  readonly settings: ContributionList<SwitchSetting>;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

export const SettingsButton = (props: SettingsProps) => {
  const settings = followSource(props.settings, ({ entries }) => entries);
  return (
    <Show when={settings().length > 0}>
      <PushButton isPressed={props.openPanels.has('settings')} onPress={() => props.onToggle('settings')}>
        Settings
      </PushButton>
    </Show>
  );
};

export const OpenSettings = (props: SettingsProps) => {
  const settings = followSource(props.settings, ({ entries }) => entries);
  return (
    <Loading>
      <Show when={props.openPanels.has('settings') && settings().length > 0}>
        <SettingsPanel settings={settings()} onClose={() => props.onToggle('settings')} />
      </Show>
    </Loading>
  );
};
