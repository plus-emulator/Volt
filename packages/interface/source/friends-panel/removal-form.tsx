import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './friend-actions.module.css';

interface RemovalFormProps {
  readonly chosenCount: number;
  readonly onRemove: () => void;
  readonly onStop: () => void;
}

const countFriends = (count: number): string => (count === 1 ? '1 friend' : `${count} friends`);

export const RemovalForm = (props: RemovalFormProps) => {
  const [hasAsked, setHasAsked] = createSignal(false);
  const isAsking = () => hasAsked() && props.chosenCount > 0;
  return (
    <div class={styles['actions']}>
      <span class={styles['question']}>
        {isAsking()
          ? `Remove ${countFriends(props.chosenCount)}?`
          : `Choose who to remove: ${props.chosenCount} chosen`}
      </span>
      <PushButton onPress={props.onStop}>Cancel</PushButton>
      <Show
        when={isAsking()}
        fallback={
          <PushButton isDisabled={props.chosenCount === 0} onPress={() => setHasAsked(true)}>
            Remove
          </PushButton>
        }
      >
        <PushButton onPress={props.onRemove}>Yes, remove</PushButton>
      </Show>
    </div>
  );
};
