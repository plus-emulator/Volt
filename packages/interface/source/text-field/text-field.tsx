import styles from './text-field.module.css';

interface TextFieldProps {
  readonly type: 'search' | 'password' | 'text';
  readonly label: string;
  readonly onInput: (text: string) => void;
  readonly onEnter?: () => void;
}

export const TextField = (props: TextFieldProps) => (
  <input
    class={styles['field']}
    type={props.type}
    placeholder={props.label}
    aria-label={props.label}
    autocomplete="off"
    onInput={(event) => props.onInput(event.currentTarget.value)}
    onKeyDown={({ key }) => {
      if (key === 'Enter') props.onEnter?.();
    }}
  />
);
