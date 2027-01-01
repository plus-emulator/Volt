import type { Friend } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendAlert } from './friend-alert.tsx';
import { FriendQuestion, type QuestionPlace } from './friend-question.tsx';
import { noteInvitation } from './invitation-pause.ts';
import styles from './invitation-question.module.css';

interface InvitationQuestionProps {
  readonly friends: readonly Friend[];
  readonly place: QuestionPlace;
  readonly onInvite: FriendsControls['commands']['invite'];
  readonly onClose: () => void;
}

const LONGEST_INVITATION = 120;

export const InvitationQuestion = (props: InvitationQuestionProps) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const [isWarned, setWarned] = createSignal(false);
  const invite = (): void => {
    if (text().trim() === '') {
      setWarned(true);
      return;
    }
    noteInvitation();
    props.onInvite(
      props.friends.map(({ id }) => id),
      text().trim(),
    );
    props.onClose();
  };
  return (
    <FriendQuestion
      title={readText('friendlist.invite.title')}
      size={[211, 175]}
      place={props.place}
      confirmTitle={readText('friendlist.invite.send')}
      isConfirmable={props.friends.length > 0}
      onConfirm={invite}
      onClose={props.onClose}
    >
      <div class={styles['invitation']}>
        <span>{readText('friendlist.invite.summary', { count: props.friends.length })}</span>
        <LongTextField
          label={readText('friendlist.invite.title')}
          text={text()}
          longestText={LONGEST_INVITATION}
          onInput={setText}
          onFinish={invite}
        />
        <span>{readText('friendlist.invite.note')}</span>
      </div>
      <Show when={isWarned()}>
        <FriendAlert
          title={readText('friendlist.invite.emptyalert.title')}
          text={readText('friendlist.invite.emptyalert.text')}
          onClose={() => setWarned(false)}
        />
      </Show>
    </FriendQuestion>
  );
};
