import { createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './password-form.module.css';

interface PasswordFormProps {
  readonly onSubmit: (password: string) => void;
}

export const PasswordForm = (props: PasswordFormProps) => {
  const [password, setPassword] = createSignal('');
  const submit = (): void => {
    if (password() !== '') props.onSubmit(password());
  };
  return (
    <div class={styles['form']}>
      <TextField type="password" label="Room password" onInput={setPassword} onEnter={submit} />
      <PushButton isDisabled={password() === ''} onPress={submit}>
        Enter
      </PushButton>
    </div>
  );
};
