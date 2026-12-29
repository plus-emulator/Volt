import { LabelledField, TextField } from '@volt/plugin-api';
import { createSignal } from 'solid-js';

interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly lowest: number;
  readonly highest: number;
  readonly onChange: (value: number) => void;
}

export const NumberField = (props: NumberFieldProps) => {
  const [typedText, setTypedText] = createSignal<string>();
  const changeText = (text: string): void => {
    setTypedText(text);
    const typedValue = Math.trunc(Number(text));
    props.onChange(Math.min(props.highest, Math.max(props.lowest, typedValue)));
  };
  return (
    <LabelledField title={props.title}>
      <TextField
        type="number"
        label={props.title}
        text={typedText() ?? String(props.value)}
        onInput={changeText}
        onLeave={() => setTypedText(undefined)}
      />
    </LabelledField>
  );
};
