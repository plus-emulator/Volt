import { Show } from 'solid-js';
import styles from './forum-row.module.css';

interface MessageCountProps {
  readonly messageCount: number;
  readonly unreadCount: number;
}

export const MessageCount = (props: MessageCountProps) => (
  <span class={styles['count']}>
    <span>
      {props.messageCount} {props.messageCount === 1 ? 'message' : 'messages'}
    </span>
    <Show when={props.unreadCount > 0}>
      <span class={styles['new']}>{props.unreadCount} new</span>
    </Show>
  </span>
);
