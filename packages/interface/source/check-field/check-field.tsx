import styles from './check-field.module.css';

interface CheckFieldProps {
  readonly title: string;
  readonly isChecked: boolean;
  readonly isDisabled?: boolean;
  readonly onChange: (isChecked: boolean) => void;
}

export const CheckField = (props: CheckFieldProps) => (
  <label class={styles['field']}>
    <input
      class={styles['box']}
      type="checkbox"
      checked={props.isChecked}
      disabled={props.isDisabled}
      onChange={({ currentTarget }) => {
        props.onChange(currentTarget.checked);
        currentTarget.checked = props.isChecked;
      }}
    />
    {props.title}
  </label>
);
