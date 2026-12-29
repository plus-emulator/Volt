import type { Forums } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { createPosting } from './create-posting.ts';
import styles from './forums-panel.module.css';

interface PostFormProps {
  readonly forums: Forums;
  readonly title?: string;
  readonly text: string;
  readonly onTitleChange?: (title: string) => void;
  readonly onTextChange: (text: string) => void;
  readonly onSend: () => void;
  readonly onCancel?: () => void;
}

const SHORTEST_POST = 10;
const LONGEST_TITLE = 120;
const LONGEST_TEXT = 4000;

export const PostForm = (props: PostFormProps) => {
  const posting = createPosting(props.forums, () => props.onTextChange(''));
  const findProblem = (): string => {
    if (props.title !== undefined && props.title.trim().length < SHORTEST_POST) {
      return `Write a title of at least ${SHORTEST_POST} characters.`;
    }
    return props.text.trim().length < SHORTEST_POST ? `Write at least ${SHORTEST_POST} characters.` : '';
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
        <output>{posting.notice() || findProblem()}</output>
        <Show when={props.onCancel}>{(onCancel) => <PushButton onPress={() => onCancel()()}>Cancel</PushButton>}</Show>
        <PushButton
          isMainAction
          isDisabled={findProblem() !== '' || posting.stage() === 'waiting'}
          onPress={() => posting.post(props.onSend)}
        >
          Post
        </PushButton>
      </div>
    </div>
  );
};
