import type { ForumThreadPage } from '@volt/world';
import { For } from 'solid-js';
import { countPages } from '../count-pages.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { describeRefusal } from './describe-refusal.ts';
import { FORUM_PAGE_SIZE } from './forum-page-size.ts';
import { ForumView } from './forum-view.tsx';
import type { OpenForumProps } from './forums-panel-props.ts';
import styles from './row-list.module.css';
import { ThreadRow } from './thread-row.tsx';

interface ThreadListProps extends OpenForumProps {
  readonly page: ForumThreadPage;
  readonly onWrite: () => void;
}

export const ThreadList = (props: ThreadListProps) => {
  const readText = useWindowTexts();
  const { commands, forums, forumWindow } = props.controls.groups.forums;
  const markRead = (): void => {
    commands.markForumRead();
    const { page } = forums;
    if (page) forumWindow.browse(page.list, page.pageNumber);
    else forumWindow.close();
  };
  return (
    <ForumView
      heading={readText('groupforum.view.all_threads')}
      leaveTitle={readText('groupforum.view.mark_read')}
      writeTitle={readText('groupforum.view.start_thread')}
      canWrite={!props.forum.refusals.start}
      status={describeRefusal(readText, props.forum.refusals.start, 'post_thread')}
      pageNumber={props.page.pageNumber}
      pageCount={countPages({ total: props.forum.threadCount, pageSize: FORUM_PAGE_SIZE })}
      onLeave={markRead}
      onWrite={props.onWrite}
      onTurn={commands.requestThreads}
    >
      <ul class={styles['rows']}>
        <For each={props.page.threads} keyed={({ id }) => id}>
          {(thread) => <ThreadRow {...props} thread={thread()} />}
        </For>
      </ul>
    </ForumView>
  );
};
