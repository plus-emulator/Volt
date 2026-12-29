import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './group-panel.module.css';

interface GroupDeletionProps {
  readonly groupName: string;
  readonly onDelete: () => void;
}

export const GroupDeletion = (props: GroupDeletionProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <div class={styles['buttons']}>
      <Show when={isAsking()} fallback={<PushButton onPress={() => setIsAsking(true)}>Delete this group</PushButton>}>
        <span class={styles['question']}>
          Delete {props.groupName} for good? Everyone leaves its group room for a moment.
        </span>
        <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
        <PushButton onPress={props.onDelete}>Delete</PushButton>
      </Show>
    </div>
  );
};
