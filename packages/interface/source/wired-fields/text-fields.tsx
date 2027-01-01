import { createSignal, Show, untrack } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { readPlainText } from '../read-plain-text.ts';
import textStyles from '../text-field/text-field.module.css';
import { LongTextField } from '../text-field/long-text-field.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { LimitedField } from './limited-field.tsx';
import { OptionRow } from './option-rows.tsx';
import { type FormOptions, keptRows, named, selectOf } from './plain-fields.tsx';
import { section } from './section.tsx';
import styles from './text-fields.module.css';

interface TextLimits {
  readonly longest: number;
  readonly part?: number;
  readonly partCount?: number;
  readonly hint?: FieldText | undefined;
  readonly placeholder?: FieldText;
  readonly height?: number;
  readonly mark?: string;
  readonly clean?: ((written: string) => string) | undefined;
}

const LINE = /\r?\n/g;
const SPACES = / /g;

export const textBox =
  (
    title: FieldText,
    { clean = (written) => written, hint, longest, part = 0, partCount, placeholder }: TextLimits,
  ): WiredField =>
  (props) => (
    <LimitedField length={props.form.readPart(part).length} longest={longest}>
      <input
        class={textStyles['field']}
        type="text"
        aria-label={props.form.text(title)}
        title={hint && props.form.text(hint)}
        placeholder={placeholder && props.form.text(placeholder)}
        autocomplete="off"
        maxlength={longest}
        value={props.form.readPart(part)}
        onInput={({ currentTarget: field }) => {
          const cleaned = clean(field.value);
          if (cleaned !== field.value) field.value = cleaned;
          props.form.writePart(part, cleaned, partCount);
        }}
      />
    </LimitedField>
  );

export const text = (title: FieldText, limits: TextLimits): WiredField => section(title, [textBox(title, limits)]);

export const nameTag =
  (name: string): WiredField =>
  () => <input class={[textStyles['field'], styles['tag']]} type="text" readonly aria-label={name} value={name} />;

export const namedText = (title: FieldText, limits: TextLimits): WiredField =>
  named(title, textBox(title, limits), 'fitted');

export const optionalText =
  (title: FieldText, Field: WiredField): WiredField =>
  (props) => {
    const written = untrack(() => props.form.readPart(0));
    const [isUsed, setIsUsed] = createSignal(written !== '');
    let kept = written;
    const use = (isChosen: boolean): void => {
      if (!isChosen) kept = props.form.readPart(0);
      props.form.writePart(0, isChosen ? kept : '');
      setIsUsed(isChosen);
    };
    return (
      <>
        <OptionRow form={props.form} type="checkbox" option={{ title }} isChosen={isUsed()} onChange={use} />
        <Show when={isUsed()}>
          <Field form={props.form} />
        </Show>
      </>
    );
  };

export const longTextBox =
  (title: FieldText, { clean, hint, longest, part = 0, height = 60 }: TextLimits): WiredField =>
  (props) => (
    <div class={styles['long']} style={{ '--height': height }}>
      <LimitedField length={props.form.readPart(part).length} longest={longest}>
        <LongTextField
          label={props.form.text(title)}
          hint={hint === undefined ? '' : readPlainText(props.form.text(hint))}
          longestText={longest}
          clean={clean}
          text={props.form.readPart(part)}
          onInput={(written) => props.form.writePart(part, written)}
        />
      </LimitedField>
    </div>
  );

export const longText = (title: FieldText, limits: TextLimits): WiredField =>
  section(title, [longTextBox(title, limits)]);

export const names = (title: FieldText, longest: number): WiredField =>
  section(title, [
    (props) => (
      <div class={styles['long']} style={{ '--height': 140 }}>
        <LongTextField
          label={props.form.text(title)}
          longestText={longest}
          text={props.form.settings().text.replaceAll('\t', '\n')}
          onInput={(written) => props.form.change({ text: written.replaceAll(LINE, '\t') })}
        />
      </div>
    ),
  ]);

export const textSelect = (title: FieldText, options: FormOptions<string>): WiredField =>
  selectOf(title, options, {
    read: (form) => form.readPart(0),
    write: (form, chosen) => form.writePart(0, chosen),
  });

export const textMenu = (title: FieldText, options: FormOptions<string>): WiredField =>
  section(title, [textSelect(title, options)]);

interface TextMode {
  readonly title: FieldText;
  readonly field?: WiredField;
}

export const textModes = (title: FieldText, modes: readonly [none: TextMode, some: TextMode]): WiredField => {
  const options = modes.map(({ field, title: name }, value) => ({
    value,
    title: name,
    ...(field && { below: [field] }),
  }));
  return section(title, [
    keptRows(options, {
      read: (form) => (form.readPart(0) === '' ? 0 : 1),
      write: (form, mode) => {
        if (mode === 0) form.writePart(0, '');
      },
    }),
  ]);
};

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
