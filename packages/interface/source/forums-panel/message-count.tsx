import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './forum-row.module.css';

interface MessageCountProps {
  readonly messageCount: number;
  readonly unreadCount: number;
}

export const MessageCount = (props: MessageCountProps) => {
  const readText = useWindowTexts();
  return (
    <span class={styles['count']}>
      <span>{readText('groupforum.view.thread_details1', { total_messages: props.messageCount })}</span>
      <Show when={props.unreadCount > 0}>
        <span class={styles['new']}>
          {readText('groupforum.view.thread_details2', { new_messages: props.unreadCount })}
        </span>
      </Show>
    </span>
  );
};
