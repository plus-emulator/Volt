import type { ScreenKeyboard } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SCREEN_KEYS } from '../wired-screens/key-names.ts';
import { ScreenKeys } from '../wired-screens/screen-keys.tsx';

interface KeyboardFieldsProps {
  readonly keyboard: ScreenKeyboard;
  readonly onChange: (keyboard: ScreenKeyboard) => void;
}

const ALL_KEYS = [...SCREEN_KEYS.keys()];

export const KeyboardFields = (props: KeyboardFieldsProps) => {
  const readText = useWindowTexts();
  const change = (part: Partial<ScreenKeyboard>): void => props.onChange({ ...props.keyboard, ...part });
  const toggle = (key: number): void => {
    const { keys } = props.keyboard;
    change({ keys: keys.includes(key) ? keys.filter((other) => other !== key) : [...keys, key] });
  };
  return (
    <>
      <p>{readText('wired.ui.keyboard.editor.description')}</p>
      <ScreenKeys keys={ALL_KEYS} pressedKeys={props.keyboard.keys} onPress={toggle} />
      <CheckField
        title={readText('wired.ui.keyboard.bind_wasd')}
        isChecked={props.keyboard.hasLetterArrows}
        onChange={(hasLetterArrows) => change({ hasLetterArrows })}
      />
      <p>{readText('wired.ui.keyboard.bind_wasd.note')}</p>
      <CheckField
        title={readText('wired.ui.keyboard.repeat_trigger')}
        isChecked={props.keyboard.isRepeating}
        onChange={(isRepeating) => change({ isRepeating })}
      />
      <p>{readText('wired.ui.keyboard.repeat_trigger.note')}</p>
    </>
  );
};
