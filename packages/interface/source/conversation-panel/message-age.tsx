import { useContext } from 'solid-js';
import { describeMessageAge } from '../describe-message-age.ts';
import { describeMoment } from '../describe-moment.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-bubble.module.css';
import { ConversationClock } from './conversation-clock.ts';

export const MessageAge = (props: { readonly sentAt: number }) => {
  const readText = useWindowTexts();
  const now = useContext(ConversationClock);
  return (
    <time class={styles['time']} title={describeMoment(props.sentAt)}>
      {describeMessageAge(readText, props.sentAt, now())}
    </time>
  );
};
