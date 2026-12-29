import type { ForumThread } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { describeMoment } from '../describe-moment.ts';
import { describeModeration } from './describe-moderation.ts';
import styles from './forum-row.module.css';

interface ThreadRowProps {
  readonly thread: ForumThread;
  readonly canOpen: boolean;
  readonly onOpen: () => void;
}

const describeThread = (thread: ForumThread): string =>
  [
    thread.isPinned && 'Pinned',
    thread.isLocked && 'Locked',
    thread.title !== '' && describeModeration(thread),
    `By ${thread.authorName}`,
    `last message by ${thread.lastAuthorName}, ${describeMoment(thread.lastMessageAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');

export const ThreadRow = (props: ThreadRowProps) => (
  <li>
    <button
      class={[styles['row'], props.thread.visibility !== 'visible' && styles['hidden']]}
      type="button"
      disabled={!props.canOpen}
      onClick={() => props.onOpen()}
    >
      <span class={styles['words']}>
        <b class={styles['title']}>{props.thread.title || describeModeration(props.thread)}</b>
        <span class={styles['note']}>{describeThread(props.thread)}</span>
      </span>
      <CountBadge count={props.thread.unreadCount} label="new messages" />
    </button>
  </li>
);
