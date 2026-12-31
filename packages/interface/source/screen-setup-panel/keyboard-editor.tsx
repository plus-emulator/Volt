import type { ScreenKeyboard } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { KeyChoice } from './key-choice.tsx';
import styles from './keyboard-editor.module.css';
import { LONGEST_TITLE } from './screen-limits.ts';

interface KeyboardEditorProps {
  readonly title: string;
  readonly keyboard: ScreenKeyboard;
  readonly onTitle: (title: string) => void;
  readonly onKeyboard: (keyboard: ScreenKeyboard) => void;
}

export const KeyboardEditor = (props: KeyboardEditorProps) => {
  const readText = useWindowTexts();
  const change = (part: Partial<ScreenKeyboard>): void => props.onKeyboard({ ...props.keyboard, ...part });
  return (
    <>
      <div class={styles['title']}>
        <span>{readText('wired.ui.title')}</span>
        <TextField
          type="text"
          label={readText('wired.ui.title')}
          hint=""
          text={props.title}
          longestText={LONGEST_TITLE}
          onInput={props.onTitle}
        />
      </div>
      <KeyChoice keyboard={props.keyboard} onChange={(keys) => change({ keys })} />
      <div>
        <CheckField
          title={readText('wired.ui.keyboard.bind_wasd')}
          isChecked={props.keyboard.hasLetterArrows}
          onChange={(hasLetterArrows) => change({ hasLetterArrows })}
        />
        <p class={styles['note']}>{readText('wired.ui.keyboard.bind_wasd.note')}</p>
        <CheckField
          title={readText('wired.ui.keyboard.repeat_trigger')}
          isChecked={props.keyboard.isRepeating}
          onChange={(isRepeating) => change({ isRepeating })}
        />
        <p class={styles['note']}>{readText('wired.ui.keyboard.repeat_trigger.note')}</p>
      </div>
    </>
  );
};
