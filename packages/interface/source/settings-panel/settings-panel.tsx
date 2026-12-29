import type { OnlineNotice, SoundChannel } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { ContributionList } from '../contribution-list.ts';
import type { SwitchSetting } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { ChatSettings } from './chat-settings.tsx';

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
const ONLINE_NOTICE_OPTIONS: readonly SelectOption<OnlineNotice>[] = [
  { value: 'everyone', title: 'All friends' },
  { value: 'relationships', title: 'Friends with a relationship' },
  { value: 'nobody', title: 'Nobody' },
];

export const SettingsPanel = (props: SettingsPanelProps) => {
  const { chooseOnlineNotice, ignoreInvitations, preferences, saveVolumes } = props.controls;
  const volumes = followSource(preferences, (source) => source.volumes);
  const isIgnoringInvitations = followSource(preferences, (source) => source.isIgnoringInvitations);
  const onlineNotice = followSource(preferences, (source) => source.onlineNotice);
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
        <SelectField
          title="Tell me who comes online"
          options={ONLINE_NOTICE_OPTIONS}
          value={onlineNotice()}
          onChange={chooseOnlineNotice}
        />
        <ChatSettings controls={props.controls} />
        <CheckField title="Ignore invitations" isChecked={isIgnoringInvitations()} onChange={ignoreInvitations} />
        <For each={settings()}>
          {({ isOn, onChange, title }) => <CheckField title={title} isChecked={isOn()} onChange={onChange} />}
        </For>
      </PanelBody>
    </Panel>
  );
};
