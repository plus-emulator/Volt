import { createUniqueId, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import checkStyles from '../check-field/check-field.module.css';
import type { SelectFieldProps } from '../select-field/select-field.tsx';
import styles from './radio-field.module.css';

interface RadioFieldProps<Value> extends SelectFieldProps<Value> {
  readonly isInRow?: boolean;
}

export const RadioField = <Value extends string | number>(props: RadioFieldProps<Value>) => {
  const name = createUniqueId();
  return (
    <fieldset class={styles['field']} disabled={props.isDisabled}>
      <legend class={styles['title']}>{props.title}</legend>
      <div
        class={styles['options']}
        data-in-row={props.isInRow ? '' : undefined}
        data-has-icons={props.options.some(({ icon }) => icon) ? '' : undefined}
      >
        <For each={props.options}>
          {({ icon, title, value }) => (
            <label class={checkStyles['field']} title={icon && title}>
              <input
                class={checkStyles['box']}
                type="radio"
                name={name}
                aria-label={title}
                checked={props.value === value}
                onChange={() => props.onChange(value)}
              />
              <Show when={icon} fallback={title}>
                {(shownIcon) => <ArtIcon name={shownIcon()} title={title} />}
              </Show>
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
};
