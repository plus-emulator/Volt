import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import type { ForumPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';
import { ThreadRow } from './thread-row.tsx';

const THREADS_PER_PAGE = 20;

export const ThreadList = (props: ForumPageProps) => {
  const { commands, openForum } = props.groups.forums;
  const threadPage = followSource(openForum, (source) => source.threadPage);
  return (
    <Show when={threadPage()} fallback={<p>Loading threads…</p>}>
      {(page) => (
        <>
          <ul class={styles['rows']}>
            <For each={page().threads} fallback={<li>Nobody started a thread yet.</li>}>
              {(thread) => (
                <ThreadRow
                  thread={thread}
                  canOpen={thread.visibility === 'visible' || props.forum.canModerate}
                  onOpen={() => openForum.enterThread(thread)}
                />
              )}
            </For>
          </ul>
          <PageTurner
            pageNumber={page().pageNumber}
            pageCount={Math.ceil(props.forum.threadCount / THREADS_PER_PAGE)}
            onTurn={commands.requestThreads}
          />
        </>
      )}
    </Show>
  );
};
