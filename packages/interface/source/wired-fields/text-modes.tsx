import { createSignal } from 'solid-js';
import type { FieldText } from './field-text.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { RadioRows } from './option-rows.tsx';
import { section } from './section.tsx';

interface TextMode {
  readonly title: FieldText;
  readonly field?: WiredField;
}

export const textModes = (title: FieldText, modes: readonly [none: TextMode, some: TextMode], part = 0): WiredField => {
  const options = modes.map(({ field, title: name }, value) => ({
    value,
    title: name,
    ...(field && { below: [field] }),
  }));
  return section(title, [
    (props) => {
      const [mode, setMode] = createSignal(props.form.readPart(part) === '' ? 0 : 1);
      const choose = (chosen: number): void => {
        setMode(chosen);
        if (chosen === 0) props.form.writePart(part, '');
      };
      return <RadioRows form={props.form} options={options} value={mode()} onChange={choose} />;
    },
  ]);
};
