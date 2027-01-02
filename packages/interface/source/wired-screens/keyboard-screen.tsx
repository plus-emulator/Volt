import type { KeyboardLayout, ScreenKeyboard } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ChatField } from '../chat-field.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { holdKeys } from './hold-keys.ts';
import styles from './keyboard-screen.module.css';
import { ScreenKeys } from './screen-keys.tsx';

interface KeyboardScreenProps {
  readonly chat: ChatField;
  readonly title: string;
  readonly keyboard: ScreenKeyboard;
  readonly layout: KeyboardLayout;
  readonly onAnswer: (input: string) => void;
  readonly onClose: () => void;
}

const RULES: WindowRules = { place: [{ end: 100 }, 'center'], margins: [47, 3, 4], isKeptInside: true };

export const KeyboardScreen = (props: KeyboardScreenProps) => {
  loadPanelArt('wired-screens');
  const readText = useWindowTexts();
  const [isFaded, setIsFaded] = createSignal(false);
  const { heldKeys, press, release } = holdKeys({
    chat: props.chat,
    keyboard: () => props.keyboard,
    layout: () => props.layout,
    onAnswer: (input) => props.onAnswer(input),
  });
  return (
    <Panel title={readText('wired.ui.room_source')} frame="dialog-keyboard" rules={RULES} onClose={props.onClose}>
      <button
        class={styles['fade']}
        type="button"
        title={readText('wired.ui.keyboard.transparency')}
        aria-label={readText('wired.ui.keyboard.transparency')}
        aria-pressed={isFaded() ? 'true' : 'false'}
        onClick={() => setIsFaded(!isFaded())}
      >
        <ArtIcon name="see-through" title="" />
      </button>
      <div class={styles['board']}>
        <Show when={props.title}>
          <strong class={styles['title']}>{props.title}</strong>
        </Show>
        <ScreenKeys
          keyboard={props.keyboard}
          layout={props.layout}
          heldKeys={heldKeys()}
          onPress={press}
          onRelease={release}
        />
      </div>
    </Panel>
  );
};
