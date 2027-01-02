import { For, Show } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import styles from './select-field.module.css';

export interface SelectOption<Value> {
  readonly value: Value;
  readonly title: string;
  readonly icon?: string;
  readonly isDisabled?: boolean;
}

export interface SelectFieldProps<Value> {
  readonly title: string;
  readonly isTitleHidden?: boolean;
  readonly placeholder?: string;
  readonly options: readonly SelectOption<Value>[];
  readonly value: Value;
  readonly isDisabled?: boolean;
  readonly look?: 'boxed' | undefined;
  readonly onChange: (value: Value) => void;
}

export const SelectField = <Value extends string | number>(props: SelectFieldProps<Value>) => {
  const choose = (position: number): void => {
    const option = props.options[position];
    if (option) props.onChange(option.value);
  };
  const findChosen = (): number => props.options.findIndex(({ value }) => value === props.value);
  const hasUnlistedValue = () => findChosen() < 0;
  return (
    <LabelledField title={props.title} isTitleHidden={props.isTitleHidden}>
      <select
        class={styles['select']}
        data-part="select"
        data-look={props.look}
        disabled={props.isDisabled}
        onChange={({ currentTarget }) => {
          choose(currentTarget.selectedIndex - (hasUnlistedValue() ? 1 : 0));
          currentTarget.selectedIndex = hasUnlistedValue() ? 0 : findChosen();
        }}
      >
        <Show when={hasUnlistedValue()}>
          <option selected disabled>
            {props.placeholder ?? props.title}
          </option>
        </Show>
        <For each={props.options} keyed={({ value }) => value}>
          {(option) => <option selected={option().value === props.value}>{option().title}</option>}
        </For>
      </select>
    </LabelledField>
  );
};
