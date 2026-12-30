import type { ScreenKeyboard } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { holdKeys } from './hold-keys.ts';
import { ScreenKeys } from './screen-keys.tsx';
import { TITLE_KEYS } from './usual-texts.ts';

interface KeyboardScreenProps {
  readonly title: string;
  readonly keyboard: ScreenKeyboard;
  readonly onAnswer: (input: string) => void;
  readonly onClose: () => void;
}

export const KeyboardScreen = (props: KeyboardScreenProps) => {
  const readText = useWindowTexts();
  const { heldKeys, press } = holdKeys(
    () => props.keyboard,
    (input) => props.onAnswer(input),
  );
  return (
    <Panel
      title={readText('wired.ui.room_source')}
      frame="dialog-keyboard"
      rules={{ place: [{ end: 100 }, 'center'], isKeptInside: true }}
      onClose={props.onClose}
    >
      <PanelBody>
        <strong>{props.title || readText(TITLE_KEYS.keyboard)}</strong>
        <ScreenKeys keys={props.keyboard.keys} pressedKeys={heldKeys()} onPress={press} />
      </PanelBody>
    </Panel>
  );
};
