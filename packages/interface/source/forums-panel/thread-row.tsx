import type { ForumThread } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { describeAge } from './describe-age.ts';
import { describeModeration } from './describe-moderation.ts';
import styles from './forum-row.module.css';
import { MessageCount } from './message-count.tsx';

interface ThreadRowProps {
  readonly thread: ForumThread;
  readonly canOpen: boolean;
  readonly onOpen: () => void;
}

const describeThread = (readText: TextReader, thread: ForumThread): string => {
  const details = readText('groupforum.view.thread_details', {
    thread_author_name: thread.authorName,
    creation_time: describeAge(readText, thread.startedAt),
    last_author_name: thread.lastAuthorName,
    update_time: describeAge(readText, thread.lastMessageAt),
  });
  const moderation = thread.title && describeModeration(readText, 'thread', thread);
  return [moderation, readPlainText(details)].filter(Boolean).join(' · ');
};

export const ThreadRow = (props: ThreadRowProps) => {
  const readText = useWindowTexts();
  return (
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
          <b class={styles['title']}>{props.thread.title || describeModeration(readText, 'thread', props.thread)}</b>
          <span class={styles['note']}>{describeThread(readText, props.thread)}</span>
        </span>
        <MessageCount messageCount={props.thread.messageCount} unreadCount={props.thread.unreadCount} />
      </button>
    </li>
  );
};
