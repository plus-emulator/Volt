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
  const hasUnlistedValue = () => !props.options.some(({ value }) => value === props.value);
  return (
    <LabelledField title={props.title} isTitleHidden={props.isTitleHidden}>
      <select
        class={styles['select']}
        data-look={props.look}
        disabled={props.isDisabled}
        onChange={(event) => choose(event.currentTarget.selectedIndex - (hasUnlistedValue() ? 1 : 0))}
      >
        <Show when={hasUnlistedValue()}>
          <option selected disabled>
            {props.title}
          </option>
        </Show>
        <For each={props.options} keyed={({ value }) => value}>
          {(option) => <option selected={option().value === props.value}>{option().title}</option>}
        </For>
      </select>
    </LabelledField>
  );
};
