import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { SwitchSetting } from '../contributions.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './settings-panel.module.css';

interface SettingsPanelProps {
  readonly settings: readonly SwitchSetting[];
  readonly onClose: () => void;
}

export const SettingsPanel = (props: SettingsPanelProps) => (
  <Panel title="Settings" onClose={props.onClose}>
    <div class={styles['settings']}>
      <For each={props.settings}>
        {({ isOn, onChange, title }) => <CheckField title={title} isChecked={isOn()} onChange={onChange} />}
      </For>
    </div>
  </Panel>
);
