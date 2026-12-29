import { PushButton } from '../push-button/push-button.tsx';
import styles from './group-panel.module.css';

interface GroupDeletionProps {
  readonly groupName: string;
  readonly onCancel: () => void;
  readonly onDelete: () => void;
}

export const GroupDeletion = (props: GroupDeletionProps) => (
  <div class={styles['buttons']}>
    <span class={styles['question']}>
      Are you sure you want to delete {props.groupName} for good? Everyone leaves its homeroom for a moment.
    </span>
    <PushButton onPress={props.onCancel}>Cancel</PushButton>
    <PushButton onPress={props.onDelete}>Delete Group</PushButton>
  </div>
);
