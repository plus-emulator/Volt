import type { ForumMessage, ForumMessagePage } from '@volt/world';
import { For } from 'solid-js';
import { countPages } from '../count-pages.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { describeRefusal } from './describe-refusal.ts';
import { FORUM_PAGE_SIZE } from './forum-page-size.ts';
import { followFirstUnread } from './follow-first-unread.ts';
import { ForumView } from './forum-view.tsx';
import type { OpenThreadProps } from './forums-panel-props.ts';
import { MessageRow } from './message-row.tsx';
import styles from './row-list.module.css';

interface MessageListProps extends OpenThreadProps {
  readonly page: ForumMessagePage;
  readonly onWrite: () => void;
  readonly onQuote: (message: ForumMessage) => void;
}

export const MessageList = (props: MessageListProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.groups.forums;
  const followUnread = followFirstUnread(() => props.open);
  const refusals = () => props.forum.refusals;
  const isLockedOut = () => props.open.thread.isLocked && refusals().moderate !== undefined;
  const status = () =>
    refusals().reply || !isLockedOut()
      ? describeRefusal(readText, refusals().reply, 'post_message')
      : describeRefusal(readText, refusals().moderate, 'post_in_locked');

  return (
    <ForumView
      heading={props.open.thread.title}
      leaveTitle={readText('groupforum.view.back')}
      writeTitle={readText('groupforum.view.reply')}
      canWrite={!refusals().reply && !isLockedOut()}
      status={status()}
      pageNumber={props.page.pageNumber}
      pageCount={countPages({ total: props.open.thread.messageCount, pageSize: FORUM_PAGE_SIZE })}
      onLeave={commands.leaveThread}
      onWrite={props.onWrite}
      onTurn={commands.requestMessages}
    >
      <ul ref={followUnread} class={styles['rows']}>
        <For each={props.page.messages} keyed={({ id }) => id}>
          {(message) => <MessageRow {...props} message={message()} />}
        </For>
      </ul>
    </ForumView>
  );
};
