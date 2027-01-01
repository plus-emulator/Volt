import { For } from 'solid-js';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import type { FieldText } from './field-text.ts';
import styles from './row-fields.module.css';
import { Fields, Section, section } from './section.tsx';

type Row = readonly [key: string, text: string];

interface RowTextRules {
  readonly longest: number;
  readonly tidy?: (written: string) => string;
}

interface RowFields {
  readonly beside: WiredField;
  readonly below: readonly WiredField[];
}

export const MOST_ROWS = 12;
const LONGEST_KEY = 40;
const ROW_COUNTS = Array.from({ length: MOST_ROWS + 1 }, (_unused, value) => ({ value, title: `${value}` }));

const isRow = (row: unknown): row is Row =>
  Array.isArray(row) && row.length === 2 && row.every((entry) => typeof entry === 'string');

const EMPTY_ROW: Row = ['', ''];

const readRows = (form: WiredForm): readonly unknown[] => {
  try {
    const rows: unknown = JSON.parse(form.settings().text);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
};

export const readCount = (form: WiredForm): number => Math.min(MOST_ROWS, Math.max(0, form.readNumber(0)));

const writeRows = (form: WiredForm, count: number, change?: { readonly position: number; readonly row: Row }): void => {
  const rows = readRows(form);
  const written = Array.from({ length: count }, (_unused, position) =>
    position === change?.position ? change.row : (rows[position] ?? EMPTY_ROW),
  );
  form.change({ text: JSON.stringify(written) });
  form.writeNumber(0, count);
};

const writeRow = (form: WiredForm, position: number, row: Row): void =>
  writeRows(form, readCount(form), { position, row });

const readRow = (form: WiredForm, position: number): Row => {
  const row = readRows(form)[position];
  return isRow(row) ? row : EMPTY_ROW;
};

const KEY_EDGES = /^_+|_+$/g;

const normalizeKey = (key: string): string => key.trim().replaceAll(' ', '_').replaceAll(KEY_EDGES, '').toLowerCase();

export const readRowKey = (form: WiredForm, position: number): string => normalizeKey(readRow(form, position)[0]);

export const readRowText = (form: WiredForm, position: number): string => readRow(form, position)[1];

export const rowText =
  (position: number, title: FieldText, { longest, tidy = (written) => written }: RowTextRules): WiredField =>
  (props) => (
    <input
      class={textStyles['field']}
      type="text"
      aria-label={props.form.text(title)}
      maxlength={longest}
      value={readRowText(props.form, position)}
      onInput={(event) =>
        writeRow(props.form, position, [readRow(props.form, position)[0], tidy(event.currentTarget.value)])
      }
    />
  );

const rowKey =
  (position: number): WiredField =>
  (props) => (
    <input
      class={textStyles['field']}
      type="text"
      aria-label={props.form.text('wiredfurni.params.link.key')}
      maxlength={LONGEST_KEY}
      value={readRow(props.form, position)[0]}
      onInput={(event) =>
        writeRow(props.form, position, [event.currentTarget.value, readRowText(props.form, position)])
      }
      onChange={(event) =>
        writeRow(props.form, position, [normalizeKey(event.currentTarget.value), readRowText(props.form, position)])
      }
    />
  );

const rowCount = section('wiredfurni.params.link.row_count', [
  (props) => (
    <WiredSelect
      title={props.form.text('wiredfurni.params.link.row_count')}
      options={ROW_COUNTS}
      value={readCount(props.form)}
      onChange={(count) => writeRows(props.form, count)}
    />
  ),
]);

export const rows = (listFields: (position: number) => RowFields): readonly WiredField[] => {
  const listed = Array.from({ length: MOST_ROWS }, (_unused, position) => ({
    key: rowKey(position),
    ...listFields(position),
  }));
  return [
    rowCount,
    (props) => (
      <For each={listed.slice(0, readCount(props.form))}>
        {({ below, beside, key }, position) => (
          <Section title={props.form.text('wiredfurni.params.link.row', { number: position() + 1 })}>
            <div class={styles['key']}>
              <span>{props.form.text('wiredfurni.params.link.key')}</span>
              <Fields form={props.form} fields={[key, beside]} />
            </div>
            <Fields form={props.form} fields={below} />
          </Section>
        )}
      </For>
    ),
  ];
};
