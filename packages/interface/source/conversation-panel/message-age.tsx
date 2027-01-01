import { useContext } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { measureAge } from '../measure-age.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-bubble.module.css';
import { ConversationClock } from './conversation-clock.ts';

export const MessageAge = (props: { readonly sentAt: number }) => {
  const readText = useWindowTexts();
  const now = useContext(ConversationClock);
  const describeAge = (): string => {
    const { amount, unit } = measureAge(Math.max(0, now() - props.sentAt) / MILLISECONDS_PER_SECOND);
    return readText(`friendlytime.${unit}.ago`, { amount });
  };
  return (
    <time class={styles['time']} title={describeMoment(props.sentAt)}>
      {describeAge()}
    </time>
  );
};
