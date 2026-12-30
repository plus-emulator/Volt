import { For } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { type FormOptions, readOptions } from './plain-fields.tsx';
import styles from './wired-fields.module.css';

interface TextLimits {
  readonly longest: number;
  readonly part?: number;
}

interface LineOptions extends TextLimits {
  readonly readHint?: (readText: TextReader) => string;
}

const LINE = /\r?\n/g;

export const text =
  (title: string, { longest, part = 0, readHint = () => '' }: LineOptions): WiredField =>
  (props) => {
    const readText = useWindowTexts();
    return (
      <LabelledField title={title}>
        <TextField
          type="text"
          label={title}
          hint={readHint(readText)}
          longestText={longest}
          text={props.form.readPart(part)}
          onInput={(written) => props.form.writePart(part, written)}
        />
      </LabelledField>
    );
  };

export const longText =
  (title: string, { longest, part = 0 }: TextLimits): WiredField =>
  (props) => (
    <LabelledField title={title}>
      <LongTextField
        label={title}
        longestText={longest}
        text={props.form.readPart(part)}
        onInput={(written) => props.form.writePart(part, written)}
      />
    </LabelledField>
  );

export const names =
  (title: string, longest: number): WiredField =>
  (props) => (
    <LabelledField title={title}>
      <LongTextField
        label={title}
        longestText={longest}
        text={props.form.settings().text.replaceAll('\t', '\n')}
        onInput={(written) => props.form.change({ text: written.replaceAll(LINE, '\t') })}
      />
    </LabelledField>
  );

export const textChoice =
  (title: string, options: FormOptions<string>, part = 0): WiredField =>
  (props) => (
    <SelectField
      title={title}
      options={readOptions(options, props.form)}
      value={props.form.readPart(part)}
      onChange={(chosen) => props.form.writePart(part, chosen)}
    />
  );

export const placeholders: WiredField = (props) => (
  <p class={styles['note']}>
    <For each={props.form.box.suggestions.placeholders}>{(name) => <code>$({name}) </code>}</For>
  </p>
);
