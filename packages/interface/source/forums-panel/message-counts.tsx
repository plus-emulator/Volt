import type { ForumThread } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './row-list.module.css';

export const MessageCounts = (props: Pick<ForumThread, 'messageCount' | 'unreadCount'>) => {
  const readText = useWindowTexts();
  return (
    <span class={styles['counts']}>
      <span>{readText('groupforum.view.thread_details1', { total_messages: props.messageCount })}</span>
      <span>{readText('groupforum.view.thread_details2', { new_messages: props.unreadCount })}</span>
    </span>
  );
};
