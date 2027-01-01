import type { Element as SolidElement } from 'solid-js';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LONGEST_MESSAGE } from './add-quote.ts';
import viewStyles from './forum-view.module.css';
import styles from './message-writer.module.css';

interface MessageFieldsProps {
  readonly heading: string;
  readonly title: string;
  readonly text: string;
  readonly isTitleFixed: boolean;
  readonly isTextFixed: boolean;
  readonly help: SolidElement;
  readonly onTitleChange: (title: string) => void;
  readonly onTextChange: (text: string) => void;
}

const LONGEST_TITLE = 120;

export const MessageFields = (props: MessageFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <div class={[viewStyles['messageBar'], styles['bar']]}>{props.heading}</div>
      <div class={styles['title']}>
        <TextField
          type="text"
          label={props.heading}
          hint=""
          text={props.title}
          longestText={LONGEST_TITLE}
          isDisabled={props.isTitleFixed}
          onInput={props.onTitleChange}
        />
      </div>
      <div class={[viewStyles['messageBar'], styles['bar']]}>
        {readText('groupforum.compose.message')}
        <span class={styles['help']}>{props.help}</span>
      </div>
      <div class={styles['text']}>
        <LongTextField
          label={readText('groupforum.compose.message')}
          text={props.text}
          longestText={LONGEST_MESSAGE}
          isDisabled={props.isTextFixed}
          onInput={props.onTextChange}
        />
      </div>
    </>
  );
};
