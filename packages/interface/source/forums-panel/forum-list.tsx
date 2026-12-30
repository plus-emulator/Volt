import type { ForumListName, ForumPage } from '@volt/world';
import { For } from 'solid-js';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FORUM_LIST_NUMBERS } from './forum-list-numbers.ts';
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
  const { commands } = props.groups.forums;
  return (
    <ForumView
      heading={readText(`groupforum.view.forums_list.${FORUM_LIST_NUMBERS[props.list]}`)}
      leaveTitle={readText('groupforum.view.mark_read')}
      status={<LinkedText markup={readText('groupforum.view.forums_list.status')} links={props.links} />}
      pageNumber={props.page?.pageNumber ?? 0}
      pageCount={props.page?.pageCount ?? 0}
      onLeave={commands.markListRead}
      onTurn={(pageNumber) => commands.browse(props.list, pageNumber)}
    >
      <ul class={styles['rows']}>
        <For each={props.page?.forums ?? []} keyed={({ groupId }) => groupId}>
          {(forum) => (
            <ForumRow
              forum={forum()}
              onOpen={() => commands.open(forum().groupId)}
              onOpenProfile={props.onOpenProfile}
            />
          )}
        </For>
      </ul>
    </ForumView>
  );
};
