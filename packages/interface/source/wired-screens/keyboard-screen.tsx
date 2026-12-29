import type { ScreenKeyboard } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { holdKeys } from './hold-keys.ts';
import { ScreenKeys } from './screen-keys.tsx';
import { USUAL_TEXTS } from './usual-texts.ts';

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
    <Panel title={props.title || USUAL_TEXTS.keyboard.title} onClose={props.onClose}>
      <PanelBody>
        <ScreenKeys keys={props.keyboard.keys} pressedKeys={heldKeys()} onPress={press} />
      </PanelBody>
    </Panel>
  );
};
