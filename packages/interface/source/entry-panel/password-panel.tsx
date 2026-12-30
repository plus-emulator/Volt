import { createSignal, onSettled } from 'solid-js';
import { isTyping } from '../is-typing.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './entry-panel.module.css';

const LONGEST_PASSWORD = 30;

interface PasswordPanelProps {
  readonly roomName: string;
  readonly isRetry: boolean;
  readonly onTry: (password: string) => void;
  readonly onClose: () => void;
}

export const PasswordPanel = (props: PasswordPanelProps) => {
  const readText = useWindowTexts();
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
      <Panel
        title={readText('navigator.password.title')}
        rules={{ place: 'press', isKeptInside: true }}
        onClose={props.onClose}
      >
        <div class={styles['entry']}>
          <strong class={styles['name']}>{props.roomName}</strong>
          <output class={styles['text']}>
            {readText(props.isRetry ? 'navigator.password.retryinfo' : 'navigator.password.info')}
          </output>
          <div ref={setField} class={styles['field']}>
            {readText('navigator.password.enter')}
            <TextField
              type="password"
              label={readText('navigator.password.enter')}
              hint=""
              longestText={LONGEST_PASSWORD}
              onInput={setPassword}
              onEnter={tryPassword}
            />
          </div>
          <div class={styles['commands']}>
            <LinkButton onPress={props.onClose}>{readText('generic.cancel')}</LinkButton>
            <PushButton isDisabled={password() === ''} onPress={tryPassword}>
              {readText('navigator.password.button.try')}
            </PushButton>
          </div>
        </div>
      </Panel>
    </div>
  );
};
