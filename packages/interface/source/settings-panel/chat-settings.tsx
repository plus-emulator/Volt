import type { BubbleWidth, ChatSpeed } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chat-settings.module.css';
import { SettingsFrame } from './settings-frame.tsx';

interface ChatSettingsProps {
  readonly controls: PreferenceControls;
  readonly onClose: () => void;
}

const LINE_BY_LINE = 'lineByLine';
const MODES: readonly (readonly [string, WindowTextKey])[] = [
  ['freeFlow', 'navigator.roomsettings.chat.mode.free.flow'],
  [LINE_BY_LINE, 'navigator.roomsettings.chat.mode.line.by.line'],
];
const BUBBLE_WIDTHS: readonly (readonly [BubbleWidth, WindowTextKey])[] = [
  ['wide', 'navigator.roomsettings.chat.bubbles.width.wide'],
  ['normal', 'navigator.roomsettings.chat.bubbles.width.normal'],
  ['thin', 'navigator.roomsettings.chat.bubbles.width.thin'],
];
const SPEEDS: readonly (readonly [ChatSpeed, WindowTextKey])[] = [
  ['fast', 'navigator.roomsettings.chat.speed.fast'],
  ['normal', 'navigator.roomsettings.chat.speed.normal'],
  ['slow', 'navigator.roomsettings.chat.speed.slow'],
];

export const ChatSettings = (props: ChatSettingsProps) => {
  const { commands, preferences } = props.controls;
  const display = followSource(preferences, (source) => source.chatDisplay);
  const readText = useWindowTexts();
  return (
    <SettingsFrame name="chat" title={readText('toolbar.chat.settings.title')} onClose={props.onClose}>
      <p class={styles['purpose']}>{readText('toolbar.chat.settings.info')}</p>
      <div class={styles['fields']}>
        <SelectField
          title={readText('toolbar.chat.settings.mode')}
          options={MODES.map(([value, key]) => ({ value, title: readText(key) }))}
          value={display().isLineByLine ? LINE_BY_LINE : 'freeFlow'}
          onChange={(mode) => commands.changeChatDisplay({ isLineByLine: mode === LINE_BY_LINE })}
        />
        <SelectField
          title={readText('toolbar.chat.settings.bubble_width')}
          options={BUBBLE_WIDTHS.map(([value, key]) => ({ value, title: readText(key) }))}
          value={display().bubbleWidth}
          onChange={(bubbleWidth) => commands.changeChatDisplay({ bubbleWidth })}
        />
        <SelectField
          title={readText('toolbar.chat.settings.scroll_speed')}
          options={SPEEDS.map(([value, key]) => ({ value, title: readText(key) }))}
          value={display().speed}
          onChange={(speed) => commands.changeChatDisplay({ speed })}
        />
      </div>
    </SettingsFrame>
  );
};
