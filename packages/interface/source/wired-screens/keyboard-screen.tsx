import type { ScreenKeyboard } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { holdKeys } from './hold-keys.ts';
import { ScreenKeys } from './screen-keys.tsx';
import { SCREEN_TITLE, USUAL_TEXTS } from './usual-texts.ts';

interface KeyboardScreenProps {
  readonly title: string;
  readonly keyboard: ScreenKeyboard;
  readonly onAnswer: (input: string) => void;
  readonly onClose: () => void;
}

export const KeyboardScreen = (props: KeyboardScreenProps) => {
  const { heldKeys, press } = holdKeys(
    () => props.keyboard,
    (input) => props.onAnswer(input),
  );
  return (
    <Panel
      title={SCREEN_TITLE}
      frame="dialog-keyboard"
      rules={{ place: [{ end: 100 }, 'center'], isKeptInside: true }}
      onClose={props.onClose}
    >
      <PanelBody>
        <strong>{props.title || USUAL_TEXTS.keyboard.title}</strong>
        <ScreenKeys keys={props.keyboard.keys} pressedKeys={heldKeys()} onPress={press} />
      </PanelBody>
    </Panel>
  );
};
