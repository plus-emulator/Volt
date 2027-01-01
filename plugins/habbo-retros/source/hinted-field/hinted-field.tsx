import { LabelledField, TextField } from '@volt/plugin-api';
import type { Element as SolidElement } from 'solid-js';
import { FieldHint } from '../field-hint/field-hint.tsx';
import styles from './hinted-field.module.css';

interface HintedFieldProps {
  readonly title: string;
  readonly hint: SolidElement;
  readonly example: string;
  readonly text: string;
  readonly longestText: number;
  readonly onInput: (text: string) => void;
}

export const HintedField = (props: HintedFieldProps) => (
  <div class={styles['field']}>
    <LabelledField title={props.title}>
      <TextField
        type="text"
        label={props.title}
        hint={props.example}
        text={props.text}
        longestText={props.longestText}
        onInput={(text) => props.onInput(text.trim())}
      />
    </LabelledField>
    <FieldHint>{props.hint}</FieldHint>
  </div>
);
