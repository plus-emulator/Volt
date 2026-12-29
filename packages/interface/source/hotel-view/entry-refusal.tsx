import type { RoomRefusal } from '@volt/world';
import { Show } from 'solid-js';
import styles from './entry-refusal.module.css';
import { PasswordForm } from './password-form.tsx';

interface EntryRefusalProps {
  readonly refusal: RoomRefusal;
  readonly onSubmitPassword: (password: string) => void;
}

const REFUSAL_MESSAGES: Readonly<Record<RoomRefusal, string>> = {
  full: 'This room is full.',
  banned: 'You are banned from this room.',
  blocked: 'The owner of this room has blocked you.',
  denied: 'Nobody opened the door.',
  kicked: 'You were kicked out of the room.',
  wrongPassword: 'You need the right password to enter this room.',
};

export const EntryRefusal = (props: EntryRefusalProps) => (
  <div class={styles['refusal']} role="alert">
    <p class={styles['message']}>{REFUSAL_MESSAGES[props.refusal]}</p>
    <Show when={props.refusal === 'wrongPassword'}>
      <PasswordForm onSubmit={props.onSubmitPassword} />
    </Show>
  </div>
);
