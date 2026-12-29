import { LabelledField, TextField } from '@volt/plugin-api';
import styles from './hinted-field.module.css';

interface HintedFieldProps {
  readonly title: string;
  readonly hint: string;
  readonly text: string;
  readonly longestText: number;
  readonly onInput: (text: string) => void;
}

export const HintedField = (props: HintedFieldProps) => (
  <LabelledField title={props.title}>
    <TextField
      type="text"
      label={props.title}
      text={props.text}
      longestText={props.longestText}
      onInput={(text) => props.onInput(text.trim())}
    />
    <small class={styles['hint']}>{props.hint}</small>
  </LabelledField>
);
