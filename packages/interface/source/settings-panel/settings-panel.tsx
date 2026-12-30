import { Match, Switch } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { ChatSettings } from './chat-settings.tsx';
import { OtherSettings } from './other-settings.tsx';
import { SoundSettings } from './sound-settings.tsx';

interface SettingsPanelProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly section: string | undefined;
  readonly onClose: () => void;
}

export const SettingsPanel = (props: SettingsPanelProps) => (
  <Switch
    fallback={<OtherSettings controls={props.controls} contributions={props.contributions} onClose={props.onClose} />}
  >
    <Match when={props.section === 'audio'}>
      <SoundSettings controls={props.controls} onClose={props.onClose} />
    </Match>
    <Match when={props.section === 'chat'}>
      <ChatSettings controls={props.controls} onClose={props.onClose} />
    </Match>
  </Switch>
);
