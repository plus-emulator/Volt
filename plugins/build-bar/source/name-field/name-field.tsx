import { onSettled } from 'solid-js';
import styles from './name-field.module.css';

interface NameFieldProps {
  readonly label: string;
  readonly startText: string;
  readonly keptText: string;
  readonly longestText: number;
  readonly onFinish: (text: string) => void;
}

export const NameField = (props: NameFieldProps) => {
  let field: HTMLInputElement | undefined;
  onSettled(() => {
    field?.focus({ preventScroll: true });
    field?.select();
  });
  return (
    <input
      ref={(element) => {
        field = element;
      }}
      class={styles['field']}
      type="text"
      autocomplete="off"
      aria-label={props.label}
      value={props.startText}
      maxlength={props.longestText}
      onBlur={({ currentTarget }) => props.onFinish(currentTarget.value)}
      onKeyDown={({ currentTarget, isComposing, key }) => {
        if (isComposing || (key !== 'Enter' && key !== 'Escape')) return;
        if (key === 'Escape') currentTarget.value = props.keptText;
        currentTarget.blur();
      }}
    />
  );
};
