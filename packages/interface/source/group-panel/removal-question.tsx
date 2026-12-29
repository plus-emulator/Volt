import type { MemberRemoval } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './group-panel.module.css';

interface RemovalQuestionProps {
  readonly question: string;
  readonly buttonTitle: string;
  readonly removal: MemberRemoval;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const RemovalQuestion = (props: RemovalQuestionProps) => (
  <div class={styles['buttons']}>
    <span class={styles['question']}>
      {props.question}
      <Show when={props.removal.furnitureCount > 0}>
        {' '}
        Furniture that stays in the group room: {props.removal.furnitureCount}.
      </Show>
    </span>
    <PushButton onPress={props.onCancel}>Cancel</PushButton>
    <PushButton onPress={props.onConfirm}>{props.buttonTitle}</PushButton>
  </div>
);
