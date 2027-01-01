import type { Friend } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-question.module.css';
import { FriendQuestion, type QuestionPlace } from './friend-question.tsx';

interface RemovalQuestionProps {
  readonly friends: readonly Friend[];
  readonly place: QuestionPlace;
  readonly onRemove: (friendIds: readonly number[]) => void;
  readonly onClose: () => void;
}

export const RemovalQuestion = (props: RemovalQuestionProps) => {
  const readText = useWindowTexts();
  const names = () => props.friends.map(({ name }) => name).join(', ');
  return (
    <FriendQuestion
      title={readText('friendlist.removefriendconfirm.title')}
      size={[160, 200]}
      place={props.place}
      confirmTitle={readText('generic.ok')}
      onConfirm={() => {
        props.onRemove(props.friends.map(({ id }) => id));
        props.onClose();
      }}
      onClose={props.onClose}
    >
      <span class={styles['names']}>
        {readText('friendlist.removefriendconfirm.userlist', { user_names: names() })}
      </span>
    </FriendQuestion>
  );
};
