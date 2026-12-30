import type { Forums } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createWriting } from './create-writing.ts';
import styles from './forums-panel.module.css';

interface MessageFormProps {
  readonly forums: Forums;
  readonly title?: string;
  readonly text: string;
  readonly onTitleChange?: (title: string) => void;
  readonly onTextChange: (text: string) => void;
  readonly onSend: () => void;
  readonly onCancel?: () => void;
}

const SHORTEST_MESSAGE = 10;
const LONGEST_TITLE = 120;
const LONGEST_TEXT = 4000;

export const MessageForm = (props: MessageFormProps) => {
  const readText = useWindowTexts();
  const writing = createWriting(props.forums, readText, () => props.onTextChange(''));
  const findProblem = (): string => {
    if (props.title !== undefined && props.title.trim().length < SHORTEST_MESSAGE) {
      return readText('groupforum.compose.subject_too_short');
    }
    return props.text.trim().length < SHORTEST_MESSAGE ? readText('groupforum.compose.message_too_short') : '';
  };
  return (
    <div class={[styles['form'], !props.onTitleChange && styles['reply']]}>
      <Show when={props.onTitleChange}>
        {(onTitleChange) => (
          <TextField
            type="text"
            label={readText('groupforum.compose.subject')}
            text={props.title ?? ''}
            longestText={LONGEST_TITLE}
            onInput={(title) => onTitleChange()(title)}
          />
        )}
      </Show>
      <LongTextField
        label={readText('groupforum.compose.message')}
        text={props.text}
        longestText={LONGEST_TEXT}
        onInput={props.onTextChange}
      />
      <div class={styles['send']}>
        <output>{writing.notice() || findProblem()}</output>
        <Show when={props.onCancel}>
          {(onCancel) => <PushButton onPress={() => onCancel()()}>{readText('groupforum.compose.cancel')}</PushButton>}
        </Show>
        <PushButton
          isMainAction
          isDisabled={findProblem() !== '' || writing.stage() === 'waiting'}
          onPress={() => writing.send(props.onSend)}
        >
          {readText('groupforum.compose.post')}
        </PushButton>
      </div>
    </div>
  );
};
