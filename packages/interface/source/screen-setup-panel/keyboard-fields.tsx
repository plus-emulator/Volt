import type { ScreenKeyboard } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { SCREEN_KEYS } from '../wired-screens/key-names.ts';
import { ScreenKeys } from '../wired-screens/screen-keys.tsx';

interface KeyboardFieldsProps {
  readonly keyboard: ScreenKeyboard;
  readonly onChange: (keyboard: ScreenKeyboard) => void;
}

const ALL_KEYS = [...SCREEN_KEYS.keys()];

export const KeyboardFields = (props: KeyboardFieldsProps) => {
  const change = (part: Partial<ScreenKeyboard>): void => props.onChange({ ...props.keyboard, ...part });
  const toggle = (key: number): void => {
    const { keys } = props.keyboard;
    change({ keys: keys.includes(key) ? keys.filter((other) => other !== key) : [...keys, key] });
  };
  return (
    <>
      <p>Choose the keys that players can press.</p>
      <ScreenKeys keys={ALL_KEYS} pressedKeys={props.keyboard.keys} onPress={toggle} />
      <CheckField
        title="W, A, S and D work as the arrows"
        isChecked={props.keyboard.hasLetterArrows}
        onChange={(hasLetterArrows) => change({ hasLetterArrows })}
      />
      <CheckField
        title="Repeat while a key is held"
        isChecked={props.keyboard.isRepeating}
        onChange={(isRepeating) => change({ isRepeating })}
      />
    </>
  );
};
