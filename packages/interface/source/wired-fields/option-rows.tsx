import { createUniqueId, For, Show } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './option-rows.module.css';
import { Fields } from './section.tsx';

interface OptionParts {
  readonly title: FieldText;
  readonly icon?: string;
  readonly hasCaption?: boolean;
  readonly beside?: readonly WiredField[];
  readonly below?: readonly WiredField[];
}

export interface FieldOption<Value = number> extends OptionParts {
  readonly value: Value;
  readonly isWholeRow?: boolean;
}

interface OptionLineProps {
  readonly type: 'checkbox' | 'radio';
  readonly group?: string | undefined;
  readonly title: string;
  readonly icon?: string | undefined;
  readonly hasCaption?: boolean | undefined;
  readonly isChosen: boolean;
  readonly onChange: (isChosen: boolean) => void;
}

const OptionLine = (props: OptionLineProps) => (
  <label class={styles['option']} title={props.icon && !props.hasCaption ? props.title : undefined}>
    <input
      class={styles['mark']}
      type={props.type}
      name={props.group}
      aria-label={props.title}
      checked={props.isChosen}
      onChange={(event) => props.onChange(event.currentTarget.checked)}
    />
    <Show when={props.icon}>{(icon) => <ArtIcon name={icon()} title={props.title} />}</Show>
    <Show when={!props.icon || props.hasCaption}>
      <span class={styles['title']}>{props.title}</span>
    </Show>
  </label>
);

interface OptionRowProps extends Omit<OptionLineProps, 'icon' | 'title' | 'hasCaption'> {
  readonly form: WiredForm;
  readonly option: OptionParts;
}

export const OptionRow = (props: OptionRowProps) => (
  <>
    <div class={styles['line']}>
      <OptionLine
        {...props}
        title={props.form.text(props.option.title)}
        icon={props.option.icon}
        hasCaption={props.option.hasCaption}
      />
      <Show when={props.option.beside}>
        <fieldset class={styles['beside']} disabled={!props.isChosen}>
          <Fields form={props.form} fields={props.option.beside} />
        </fieldset>
      </Show>
    </div>
    <Show when={props.option.below}>
      <fieldset class={styles['below']} disabled={!props.isChosen}>
        <Fields form={props.form} fields={props.option.below} />
      </fieldset>
    </Show>
  </>
);

interface RadioRowsProps<Value> {
  readonly form: WiredForm;
  readonly options: readonly FieldOption<Value>[];
  readonly value: Value;
  readonly columns?: number | undefined;
  readonly onChange: (value: Value) => void;
}

export const RadioRows = <Value extends string | number>(props: RadioRowsProps<Value>) => {
  const group = createUniqueId();
  return (
    <div class={styles['rows']} role="radiogroup" style={{ '--columns': props.columns ?? 1 }}>
      <For each={props.options} keyed={({ value }) => value}>
        {(option) => (
          <div class={styles['cell']} data-whole-row={option().isWholeRow ? '' : undefined}>
            <OptionRow
              form={props.form}
              type="radio"
              group={group}
              option={option()}
              isChosen={props.value === option().value}
              onChange={() => props.onChange(option().value)}
            />
          </div>
        )}
      </For>
    </div>
  );
};
