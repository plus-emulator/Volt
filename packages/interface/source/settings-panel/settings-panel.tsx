import type { OnlineNotice } from '@volt/world';
import { For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { SettingsGroup } from './settings-group.tsx';
import { ChatSettings } from './chat-settings.tsx';
import { ScreenWarningField } from './screen-warning-field.tsx';
import { ThemeField } from './theme-field.tsx';
import { VolumeFields } from './volume-fields.tsx';

interface SettingsPanelProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly onClose: () => void;
}

const NO_PLACE = {};
const ONLINE_NOTICE_OPTIONS: readonly SelectOption<OnlineNotice>[] = [
  { value: 'everyone', title: 'All friends' },
  { value: 'relationships', title: 'Friends with a relationship' },
  { value: 'nobody', title: 'Nobody' },
];

export const SettingsPanel = (props: SettingsPanelProps) => {
  const { arrowWalking, chooseOnlineNotice, ignoreInvitations, keepCameraStill, preferences } = props.controls;
  const isIgnoringInvitations = followSource(preferences, (source) => source.isIgnoringInvitations);
  const isCameraStill = followSource(preferences, (source) => source.isCameraStill);
  const onlineNotice = followSource(preferences, (source) => source.onlineNotice);
  const settings = followSource(props.contributions.settings, ({ entries }) => entries);
  return (
    <Panel title="Settings" onClose={props.onClose}>
      <PanelBody>
        <Show when={props.controls.theme.themes.length > 0}>
          <SettingsGroup title="Look">
            <ThemeField controls={props.controls.theme} />
          </SettingsGroup>
        </Show>
        <SettingsGroup title="Sounds">
          <VolumeFields controls={props.controls} />
        </SettingsGroup>
        <SettingsGroup title="Chat">
          <ChatSettings controls={props.controls} />
        </SettingsGroup>
        <SettingsGroup title="Room">
          <CheckField
            title="Move the room along when I walk"
            isChecked={!isCameraStill()}
            onChange={(isMoving) => keepCameraStill(!isMoving)}
          />
          <CheckField title="Walk with the arrow keys" isChecked={arrowWalking.isOn()} onChange={arrowWalking.turn} />
          <ScreenWarningField controls={props.controls} />
        </SettingsGroup>
        <SettingsGroup title="Friends">
          <SelectField
            title="Tell me who comes online"
            options={ONLINE_NOTICE_OPTIONS}
            value={onlineNotice()}
            onChange={chooseOnlineNotice}
          />
          <CheckField title="Ignore invitations" isChecked={isIgnoringInvitations()} onChange={ignoreInvitations} />
        </SettingsGroup>
        <Show when={settings().length > 0}>
          <SettingsGroup title="Plugins">
            <For each={settings()}>
              {({ isOn, onChange, title }) => <CheckField title={title} isChecked={isOn()} onChange={onChange} />}
            </For>
          </SettingsGroup>
        </Show>
        <PlacedParts parts={props.contributions.parts.settings} place={NO_PLACE} />
      </PanelBody>
    </Panel>
  );
};
