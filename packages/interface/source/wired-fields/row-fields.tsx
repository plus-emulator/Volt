import { For } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './wired-fields.module.css';

type Row = readonly [key: string, text: string];

export const MOST_ROWS = 12;
const LONGEST_KEY = 40;

const isRow = (row: unknown): row is Row =>
  Array.isArray(row) && row.length === 2 && row.every((entry) => typeof entry === 'string');

const readRows = (form: WiredForm): readonly Row[] => {
  try {
    const rows: unknown = JSON.parse(form.settings().text);
    return Array.isArray(rows) ? rows.filter(isRow) : [];
  } catch {
    return [];
  }
};

const resize = (form: WiredForm, count: number): void => {
  const rows = readRows(form);
  const text = JSON.stringify(Array.from({ length: count }, (_unused, position) => rows[position] ?? ['', '']));
  form.writeNumber(0, count);
  form.change({ text });
};

const writeRow = (form: WiredForm, position: number, row: Row): void =>
  form.change({ text: JSON.stringify(readRows(form).with(position, row)) });

export const rowText =
  (position: number, title: string, longest: number): WiredField =>
  (props) => {
    const row = (): Row => readRows(props.form)[position] ?? ['', ''];
    return (
      <LabelledField title={title}>
        <TextField
          type="text"
          label={title}
          hint=""
          longestText={longest}
          text={row()[1]}
          onInput={(written) => writeRow(props.form, position, [row()[0], written])}
        />
      </LabelledField>
    );
  };

export const rows = (listFields: (position: number) => readonly WiredField[]): WiredField => {
  const fieldsOfRows = Array.from({ length: MOST_ROWS }, (_unused, position) => listFields(position));
  return (props) => {
    const count = (): number => props.form.readNumber(0);
    const row = (position: number): Row => readRows(props.form)[position] ?? ['', ''];
    return (
      <>
        <NumberField
          title="Number of rows"
          least={0}
          most={MOST_ROWS}
          value={count()}
          onChange={(value) => resize(props.form, value)}
        />
        <For each={fieldsOfRows.slice(0, count())}>
          {(fields, position) => (
            <section class={styles['group']}>
              <LabelledField title={`Key ${position() + 1}`}>
                <TextField
                  type="text"
                  label={`Key ${position() + 1}`}
                  hint=""
                  longestText={LONGEST_KEY}
                  text={row(position())[0]}
                  onInput={(key) => writeRow(props.form, position(), [key, row(position())[1]])}
                />
              </LabelledField>
              <For each={fields}>{(Field) => <Field form={props.form} />}</For>
            </section>
          )}
        </For>
      </>
    );
  };
};
