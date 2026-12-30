import { type Element as SolidElement, Show } from 'solid-js';
import styles from './name-field.module.css';

interface FieldWithErrorProps {
  readonly error: string | undefined;
  readonly children: SolidElement;
}

export const FieldWithError = (props: FieldWithErrorProps) => (
  <span class={styles['field']} data-has-error={props.error ? '' : undefined}>
    {props.children}
    <Show when={props.error}>
      <span class={styles['error']} role="alert">
        {props.error}
      </span>
    </Show>
  </span>
);
