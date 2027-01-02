import { useContext } from 'solid-js';
import { describeMessageAge } from '../describe-message-age.ts';
import { describeTime } from '../describe-date.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-bubble.module.css';
import { ConversationClock } from './conversation-clock.ts';

export const MessageAge = (props: { readonly sentAt: number }) => {
  const readText = useWindowTexts();
  const now = useContext(ConversationClock);
  return (
    <time class={styles['time']} title={describeTime(props.sentAt)}>
      {describeMessageAge(readText, props.sentAt, now())}
    </time>
  );
};
