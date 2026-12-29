import type { Forums } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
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
  const writing = createWriting(props.forums, () => props.onTextChange(''));
  const findProblem = (): string => {
    if (props.title !== undefined && props.title.trim().length < SHORTEST_MESSAGE) {
      return `Write a title of at least ${SHORTEST_MESSAGE} characters.`;
    }
    return props.text.trim().length < SHORTEST_MESSAGE ? `Write at least ${SHORTEST_MESSAGE} characters.` : '';
  };
  return (
    <div class={[styles['form'], !props.onTitleChange && styles['reply']]}>
      <Show when={props.onTitleChange}>
        {(onTitleChange) => (
          <TextField
            type="text"
            label="Title of the thread"
            text={props.title ?? ''}
            longestText={LONGEST_TITLE}
            onInput={(title) => onTitleChange()(title)}
          />
        )}
      </Show>
      <LongTextField label="Your message" text={props.text} longestText={LONGEST_TEXT} onInput={props.onTextChange} />
      <div class={styles['send']}>
        <output>{writing.notice() || findProblem()}</output>
        <Show when={props.onCancel}>{(onCancel) => <PushButton onPress={() => onCancel()()}>Cancel</PushButton>}</Show>
        <PushButton
          isMainAction
          isDisabled={findProblem() !== '' || writing.stage() === 'waiting'}
          onPress={() => writing.send(props.onSend)}
        >
          Post
        </PushButton>
      </div>
    </div>
  );
};
