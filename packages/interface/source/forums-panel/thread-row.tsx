import type { ForumThread } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeMoment } from '../describe-moment.ts';
import { describeModeration } from './describe-moderation.ts';
import styles from './forum-row.module.css';
import { MessageCount } from './message-count.tsx';

interface ThreadRowProps {
  readonly thread: ForumThread;
  readonly canOpen: boolean;
  readonly onOpen: () => void;
}

const describeThread = (thread: ForumThread): string =>
  [
    thread.title !== '' && describeModeration(thread),
    thread.authorName && `By ${thread.authorName}`,
    `last message${thread.lastAuthorName && ` by ${thread.lastAuthorName}`}, ${describeMoment(thread.lastMessageAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');

export const ThreadRow = (props: ThreadRowProps) => (
  <li class={styles['item']}>
    <button
      class={[styles['row'], props.thread.visibility !== 'visible' && styles['hidden']]}
      type="button"
      disabled={!props.canOpen}
      onClick={() => props.onOpen()}
    >
      <span class={styles['marks']}>
        <Show when={props.thread.isLocked}>
          <ArtIcon name="thread-locked" title="Locked" />
        </Show>
        <Show when={props.thread.isPinned}>
          <ArtIcon name="thread-pinned" title="Pinned" />
        </Show>
      </span>
      <span class={styles['words']}>
        <b class={styles['title']}>{props.thread.title || describeModeration(props.thread)}</b>
        <span class={styles['note']}>{describeThread(props.thread)}</span>
      </span>
      <MessageCount messageCount={props.thread.messageCount} unreadCount={props.thread.unreadCount} />
    </button>
  </li>
);
