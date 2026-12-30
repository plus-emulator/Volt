import type { ScreenMessage } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BUTTON_KEYS } from '../wired-screens/usual-texts.ts';
import styles from './screen-setup-panel.module.css';

interface MessageFieldsProps {
  readonly message: ScreenMessage;
  readonly onChange: (message: ScreenMessage) => void;
}

const LONGEST_BODY = 2000;
const LONGEST_BUTTON = 40;

export const MessageFields = (props: MessageFieldsProps) => {
  const change = (part: Partial<ScreenMessage>): void => props.onChange({ ...props.message, ...part });
  const readText = useWindowTexts();
  const buttonKeys = () => BUTTON_KEYS[props.message.kind];
  return (
    <>
      <LabelledField title="Text">
        <textarea
          class={styles['text']}
          placeholder={readText('wired.ui.editor.empty_body')}
          rows="6"
          maxlength={LONGEST_BODY}
          value={props.message.body}
          onInput={(event) => change({ body: event.currentTarget.value })}
        />
      </LabelledField>
      <LabelledField title="Button">
        <TextField
          type="text"
          label={readText(buttonKeys().main)}
          text={props.message.mainButton}
          longestText={LONGEST_BUTTON}
          onInput={(mainButton) => change({ mainButton })}
        />
      </LabelledField>
      <Show when={props.message.kind === 'warning'}>
        <CheckField
          title={readText('wired.ui.editor.add_button')}
          isChecked={props.message.otherButton !== undefined}
          onChange={(hasOther) => change({ otherButton: hasOther ? '' : undefined })}
        />
      </Show>
      <Show when={props.message.otherButton !== undefined}>
        <LabelledField title="Second button">
          <TextField
            type="text"
            label={readText(buttonKeys().other)}
            text={props.message.otherButton ?? ''}
            longestText={LONGEST_BUTTON}
            onInput={(otherButton) => change({ otherButton })}
          />
        </LabelledField>
      </Show>
    </>
  );
};
