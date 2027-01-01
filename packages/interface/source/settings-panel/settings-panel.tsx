import { Match, Switch } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { ChatSettings } from './chat-settings.tsx';
import { HiddenWords } from './hidden-words.tsx';
import { OtherSettings } from './other-settings.tsx';
import type { SettingsSection } from './settings-frame.tsx';
import { SoundSettings } from './sound-settings.tsx';

interface SettingsPanelProps {
  readonly controls: PreferenceControls;
  readonly safety: SafetyControls;
  readonly contributions: Contributions;
  readonly section: string | undefined;
  readonly onClose: () => void;
}

export const SettingsPanel = (props: SettingsPanelProps) => {
  const isOpen = (section: SettingsSection): boolean => props.section === section;
  return (
    <Switch
      fallback={<OtherSettings controls={props.controls} contributions={props.contributions} onClose={props.onClose} />}
    >
      <Match when={isOpen('sound')}>
        <SoundSettings controls={props.controls} onClose={props.onClose} />
      </Match>
      <Match when={isOpen('chat')}>
        <ChatSettings controls={props.controls} onClose={props.onClose} />
      </Match>
      <Match when={isOpen('words')}>
        <HiddenWords controls={props.safety} onClose={props.onClose} />
      </Match>
    </Switch>
  );
};
