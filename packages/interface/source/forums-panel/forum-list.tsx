import { FORUM_LIST_NUMBERS, type ForumListName, type ForumPage } from '@volt/world';
import { For } from 'solid-js';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ForumRow } from './forum-row.tsx';
import { ForumView } from './forum-view.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import styles from './row-list.module.css';

interface ForumListProps extends ForumsPanelProps {
  readonly page: ForumPage | undefined;
  readonly list: ForumListName;
}

export const ForumList = (props: ForumListProps) => {
  const readText = useWindowTexts();
  const { commands, forumWindow } = props.controls.groups.forums;
  const markRead = (): void => {
    commands.markListRead();
    forumWindow.close();
  };
  return (
    <ForumView
      heading={readText(`groupforum.view.forums_list.${FORUM_LIST_NUMBERS[props.list]}`)}
      leaveTitle={readText('groupforum.view.mark_read')}
      status={<LinkedText markup={readText('groupforum.view.forums_list.status')} links={props.controls.links} />}
      pageNumber={props.page?.pageNumber ?? 0}
      pageCount={props.page?.pageCount ?? 0}
      onLeave={markRead}
      onTurn={(pageNumber) => forumWindow.browse(props.list, pageNumber)}
    >
      <ul class={styles['rows']}>
        <For each={props.page?.forums ?? []} keyed={({ groupId }) => groupId}>
          {(forum) => (
            <ForumRow
              forum={forum()}
              onOpen={() => forumWindow.open(forum().groupId)}
              onOpenProfile={props.controls.profile.commands.open}
            />
          )}
        </For>
      </ul>
    </ForumView>
  );
};
