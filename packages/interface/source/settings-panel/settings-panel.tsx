import type { SoundChannel } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { ContributionList } from '../contribution-list.ts';
import type { SwitchSetting } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { PreferenceControls } from '../preference-controls.ts';

interface SettingsPanelProps {
  readonly controls: PreferenceControls;
  readonly settings: ContributionList<SwitchSetting>;
  readonly onClose: () => void;
}

const LOUDEST_VOLUME = 100;
const CHANNELS: readonly { readonly name: SoundChannel; readonly title: string }[] = [
  { name: 'hotel', title: 'Hotel sounds' },
  { name: 'furniture', title: 'Furniture sounds' },
  { name: 'music', title: 'Music' },
  { name: 'wired', title: 'Wired sounds' },
];

export const SettingsPanel = (props: SettingsPanelProps) => {
  const { ignoreInvitations, preferences, saveVolumes } = props.controls;
  const volumes = followSource(preferences, (source) => source.volumes);
  const isIgnoringInvitations = followSource(preferences, (source) => source.isIgnoringInvitations);
  const settings = followSource(props.settings, ({ entries }) => entries);
  return (
    <Panel title="Settings" onClose={props.onClose}>
      <PanelBody>
        <For each={CHANNELS}>
          {({ name, title }) => (
            <LabelledField title={title}>
              <input
                type="range"
                min="0"
                max={LOUDEST_VOLUME}
                value={volumes()[name]}
                onInput={(event) => preferences.changeVolumes({ [name]: event.currentTarget.valueAsNumber })}
                onChange={saveVolumes}
              />
            </LabelledField>
          )}
        </For>
        <CheckField title="Ignore invitations" isChecked={isIgnoringInvitations()} onChange={ignoreInvitations} />
        <For each={settings()}>
          {({ isOn, onChange, title }) => <CheckField title={title} isChecked={isOn()} onChange={onChange} />}
        </For>
      </PanelBody>
    </Panel>
  );
};
