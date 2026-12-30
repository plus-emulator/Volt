import { createSignal, onSettled } from 'solid-js';
import { isTyping } from '../is-typing.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './entry-panel.module.css';

const LONGEST_PASSWORD = 30;

interface PasswordPanelProps {
  readonly roomName: string;
  readonly isRetry: boolean;
  readonly onTry: (password: string) => void;
  readonly onClose: () => void;
}

export const PasswordPanel = (props: PasswordPanelProps) => {
  const [password, setPassword] = createSignal('');
  const [field, setField] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    if (!isTyping()) field()?.querySelector('input')?.focus({ preventScroll: true });
  });
  const tryPassword = (): void => {
    if (password() !== '') props.onTry(password());
  };
  return (
    <div class={styles['place']} data-kind="password">
      <Panel title="Password" rules={{ place: 'center', isKeptInside: true }} onClose={props.onClose}>
        <div class={styles['entry']}>
          <strong class={styles['name']}>{props.roomName}</strong>
          <output class={styles['text']}>
            {props.isRetry
              ? 'Wrong password. Please retry, or cancel entering the room.'
              : 'This room is locked with a password. Please enter the correct password to access the room.'}
          </output>
          <div ref={setField} class={styles['field']}>
            Enter password
            <TextField
              type="password"
              label="Enter password"
              longestText={LONGEST_PASSWORD}
              onInput={setPassword}
              onEnter={tryPassword}
            />
          </div>
          <div class={styles['commands']}>
            <LinkButton onPress={props.onClose}>Cancel</LinkButton>
            <PushButton isDisabled={password() === ''} onPress={tryPassword}>
              Try password
            </PushButton>
          </div>
        </div>
      </Panel>
    </div>
  );
};
