import type { Friend } from '@volt/world';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './friend-list-footer.module.css';

interface RemovalFormProps {
  readonly friends: readonly Friend[];
  readonly onRemove: FriendsControls['remove'];
  readonly onStop: () => void;
}

const MOST_NAMES = 5;

const describeFriends = (friends: readonly Friend[]): string =>
  friends.length > MOST_NAMES ? `${friends.length} friends` : friends.map(({ name }) => name).join(', ');

export const RemovalForm = (props: RemovalFormProps) => {
  const remove = (): void => {
    props.onRemove(props.friends.map(({ id }) => id));
    props.onStop();
  };
  return (
    <>
      <span>Remove friends: {describeFriends(props.friends)}?</span>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onStop}>Cancel</PushButton>
        <PushButton isDisabled={props.friends.length === 0} onPress={remove}>
          Yes, remove
        </PushButton>
      </div>
    </>
  );
};
