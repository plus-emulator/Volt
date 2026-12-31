import { Show } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { readPlainText } from '../read-plain-text.ts';
import textStyles from '../text-field/text-field.module.css';
import { LongTextField } from '../text-field/long-text-field.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { type FormOptions, nameOptions } from './plain-fields.tsx';
import { section } from './section.tsx';
import styles from './text-fields.module.css';

interface TextLimits {
  readonly longest: number;
  readonly part?: number;
  readonly partCount?: number;
  readonly hint?: FieldText;
  readonly placeholder?: FieldText;
  readonly rows?: number;
  readonly mark?: string;
}

const LINE = /\r?\n/g;
const SPACES = / /g;

export const textBox =
  (title: FieldText, { hint, longest, part = 0, partCount, placeholder }: TextLimits): WiredField =>
  (props) => (
    <input
      class={textStyles['field']}
      type="text"
      aria-label={props.form.text(title)}
      title={hint && props.form.text(hint)}
      placeholder={placeholder && props.form.text(placeholder)}
      autocomplete="off"
      maxlength={longest}
      value={props.form.readPart(part)}
      onInput={(event) => props.form.writePart(part, event.currentTarget.value, partCount)}
    />
  );

export const text = (title: FieldText, limits: TextLimits): WiredField => section(title, [textBox(title, limits)]);

export const nameTag =
  (name: string): WiredField =>
  () => <input class={[textStyles['field'], styles['tag']]} type="text" readonly aria-label={name} value={name} />;

export const namedText = (title: FieldText, limits: TextLimits): WiredField => {
  const Box = textBox(title, limits);
  return (props) => (
    <div class={styles['named']}>
      <span>{props.form.text(title)}</span>
      <Box form={props.form} />
    </div>
  );
};

export const longTextBox =
  (title: FieldText, { hint, longest, part = 0, rows = 5 }: TextLimits): WiredField =>
  (props) => (
    <div class={styles['long']} style={{ '--rows': rows }}>
      <LongTextField
        label={props.form.text(title)}
        hint={hint === undefined ? '' : readPlainText(props.form.text(hint))}
        longestText={longest}
        text={props.form.readPart(part)}
        onInput={(written) => props.form.writePart(part, written)}
      />
    </div>
  );

export const longText = (title: FieldText, limits: TextLimits): WiredField =>
  section(title, [longTextBox(title, limits)]);

export const names = (title: FieldText, longest: number): WiredField =>
  section(title, [
    (props) => (
      <div class={styles['long']} style={{ '--rows': 10 }}>
        <LongTextField
          label={props.form.text(title)}
          longestText={longest}
          text={props.form.settings().text.replaceAll('\t', '\n')}
          onInput={(written) => props.form.change({ text: written.replaceAll(LINE, '\t') })}
        />
      </div>
    ),
  ]);

export const textSelect =
  (title: FieldText, options: FormOptions<string>, part = 0): WiredField =>
  (props) => (
    <WiredSelect
      title={props.form.text(title)}
      options={nameOptions(props.form, options)}
      value={props.form.readPart(part)}
      onChange={(chosen) => props.form.writePart(part, chosen)}
    />
  );

export const textMenu = (title: FieldText, options: FormOptions<string>, part = 0): WiredField =>
  section(title, [textSelect(title, options, part)]);

export const variableName = (title: FieldText, { longest, mark }: TextLimits): WiredField =>
  section(title, [
    (props) => {
      const preview = (): string =>
        readPlainText(
          props.form.text('wiredfurni.params.texts.placeholder_preview', {
            placeholder: `${mark}(${props.form.readPart(0)})`,
          }),
        );
      return (
        <>
          <input
            class={textStyles['field']}
            type="text"
            aria-label={props.form.text(title)}
            autocomplete="off"
            maxlength={longest}
            value={props.form.readPart(0)}
            onInput={(event) => {
              const written = event.currentTarget.value.replaceAll(SPACES, '_').toLowerCase();
              event.currentTarget.value = written;
              props.form.writePart(0, written);
            }}
          />
          <Show when={mark}>
            <p class={styles['preview']}>{preview()}</p>
          </Show>
        </>
      );
    },
  ]);

export const placeholderNames: WiredField = (props) => (
  <Show when={props.form.box.suggestions.placeholders.length > 0}>
    <p class={styles['preview']}>{props.form.box.suggestions.placeholders.map((name) => `$(${name})`).join(' ')}</p>
  </Show>
);

export const messageBox = (limits: Omit<TextLimits, 'rows'>): WiredField =>
  section('wiredfurni.params.message', [
    longTextBox('wiredfurni.params.message', { ...limits, rows: 8 }),
    placeholderNames,
  ]);
