import { createUniqueId, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import checkStyles from '../check-field/check-field.module.css';
import hiddenStyles from '../hidden-text/hidden-text.module.css';
import type { SelectFieldProps } from '../select-field/select-field.tsx';
import styles from './radio-field.module.css';

export const RadioField = <Value extends string | number>(props: SelectFieldProps<Value>) => {
  const name = createUniqueId();
  return (
    <fieldset class={styles['field']} disabled={props.isDisabled}>
      <legend class={props.isTitleHidden ? hiddenStyles['text'] : styles['title']}>{props.title}</legend>
      <div class={styles['options']} data-has-icons={props.options.some(({ icon }) => icon) ? '' : undefined}>
        <For each={props.options} keyed={({ value }) => value}>
          {(option) => (
            <label class={checkStyles['field']} title={option().icon && option().title}>
              <input
                class={checkStyles['box']}
                type="radio"
                name={name}
                aria-label={option().title}
                disabled={option().isDisabled}
                checked={props.value === option().value}
                onChange={() => props.onChange(option().value)}
              />
              <Show when={option().icon} fallback={option().title}>
                {(shownIcon) => <ArtIcon name={shownIcon()} title={option().title} />}
              </Show>
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
};
