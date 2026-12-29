import type { LinkAnswer } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './link-panel.module.css';

interface NewNetworkFieldProps {
  readonly answer: LinkAnswer | undefined;
  readonly onCreate: (name: string) => void;
}

const LONGEST_NAME = 255;

export const NewNetworkField = (props: NewNetworkFieldProps) => {
  const [name, setName] = createSignal('');
  createEffect(
    () => props.answer,
    (answer) => {
      if (answer?.operation === 'create' && answer.problem === 0) setName('');
    },
  );
  return (
    <div class={styles['row']}>
      <TextField
        type="text"
        label="Name of a new network"
        text={name()}
        longestText={LONGEST_NAME}
        onInput={setName}
        onEnter={() => props.onCreate(name())}
      />
      <PushButton isDisabled={name().trim() === ''} onPress={() => props.onCreate(name())}>
        Create
      </PushButton>
    </div>
  );
};
