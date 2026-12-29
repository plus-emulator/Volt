import styles from './check-field.module.css';

interface CheckFieldProps {
  readonly title: string;
  readonly isChecked: boolean;
  readonly isOnlyChoice?: boolean;
  readonly isDisabled?: boolean;
  readonly onChange: (isChecked: boolean) => void;
}

export const CheckField = (props: CheckFieldProps) => (
  <label class={styles['field']}>
    <input
      class={styles['box']}
      type={props.isOnlyChoice ? 'radio' : 'checkbox'}
      checked={props.isChecked}
      disabled={props.isDisabled}
      onChange={(event) => props.onChange(event.currentTarget.checked)}
    />
    {props.title}
  </label>
);
