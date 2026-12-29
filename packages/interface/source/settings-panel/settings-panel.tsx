import { Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import { ChatSettings } from './chat-settings.tsx';
import { OtherSettings } from './other-settings.tsx';
import { SettingsGroup } from './settings-group.tsx';
import { VolumeFields } from './volume-fields.tsx';

interface SettingsPanelProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly section: string | undefined;
  readonly onClose: () => void;
}

const SECTION_TITLES: Readonly<Record<string, string>> = {
  audio: 'Audio settings',
  chat: 'Chat settings',
  other: 'Other settings',
};

export const SettingsPanel = (props: SettingsPanelProps) => {
  const isShown = (section: string): boolean => props.section === undefined || props.section === section;
  return (
    <Panel title={SECTION_TITLES[props.section ?? ''] ?? 'Settings'} onClose={props.onClose}>
      <PanelBody>
        <Show when={isShown('audio')}>
          <SettingsGroup title="Sounds">
            <VolumeFields controls={props.controls} />
          </SettingsGroup>
        </Show>
        <Show when={isShown('chat')}>
          <SettingsGroup title="Chat">
            <ChatSettings controls={props.controls} />
          </SettingsGroup>
        </Show>
        <Show when={isShown('other')}>
          <OtherSettings controls={props.controls} contributions={props.contributions} />
        </Show>
      </PanelBody>
    </Panel>
  );
};
