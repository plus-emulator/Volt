import type { ScreenMessage } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BUTTON_KEYS } from '../wired-screens/usual-texts.ts';
import { EditableText } from './editable-text.tsx';
import styles from './message-editor.module.css';

interface MessageButtonsProps {
  readonly message: ScreenMessage;
  readonly onChange: (part: Partial<ScreenMessage>) => void;
}

const LONGEST_BUTTON = 40;

const OtherButton = (props: MessageButtonsProps) => {
  const readText = useWindowTexts();
  const usualText = () => readText(BUTTON_KEYS[props.message.kind].other);
  return (
    <div class={styles['other']}>
      <EditableText
        look="button"
        label={usualText()}
        text={props.message.otherButton ?? ''}
        usualText={usualText()}
        longestText={LONGEST_BUTTON}
        onChange={(otherButton) => props.onChange({ otherButton })}
      >
        {props.message.otherButton || usualText()}
      </EditableText>
      <Show when={props.message.kind === 'warning'}>
        <button
          class={styles['remove']}
          type="button"
          aria-label={readText('wired.ui.editor.remove_button')}
          title={readText('wired.ui.editor.remove_button')}
          onClick={() => props.onChange({ otherButton: undefined })}
        >
          <ArtIcon name="remove-button" title="" />
        </button>
      </Show>
    </div>
  );
};

export const MessageButtons = (props: MessageButtonsProps) => {
  const readText = useWindowTexts();
  const usualText = () => readText(BUTTON_KEYS[props.message.kind].main);
  const hasOtherButton = () => props.message.otherButton !== undefined;
  return (
    <>
      <Show when={props.message.kind === 'warning' && !hasOtherButton()}>
        <span class={styles['add']}>
          <PushButton
            label={readText('wired.ui.editor.add_button')}
            onPress={() => props.onChange({ otherButton: '' })}
          >
            +
          </PushButton>
        </span>
      </Show>
      <Show when={hasOtherButton()}>
        <OtherButton {...props} />
      </Show>
      <EditableText
        look="button"
        isMainAction={props.message.kind !== 'notification'}
        label={usualText()}
        text={props.message.mainButton}
        usualText={usualText()}
        longestText={LONGEST_BUTTON}
        onChange={(mainButton) => props.onChange({ mainButton })}
      >
        {props.message.mainButton || usualText()}
      </EditableText>
    </>
  );
};
