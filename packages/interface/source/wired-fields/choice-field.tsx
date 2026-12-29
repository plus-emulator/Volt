import { Show } from 'solid-js';
import { RadioField } from '../radio-field/radio-field.tsx';
import { SelectField, type SelectFieldProps } from '../select-field/select-field.tsx';

const MOST_RADIOS = 5;
const LONGEST_TITLE_IN_ROW = 9;

export const ChoiceField = <Value extends string | number>(props: SelectFieldProps<Value>) => {
  const hasIcons = () => props.options.some(({ icon }) => icon);
  const hasFewOptions = () => props.options.length > 0 && props.options.length <= MOST_RADIOS;
  const isShort = () => props.options.every(({ title }) => title.length <= LONGEST_TITLE_IN_ROW);
  return (
    <Show when={hasIcons() || hasFewOptions()} fallback={<SelectField {...props} />}>
      <RadioField {...props} isInRow={isShort()} />
    </Show>
  );
};
