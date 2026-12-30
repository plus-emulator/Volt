import type { GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { GroupControls } from '../group-controls.ts';
import type { TextReader } from '../window-texts.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { GROUP_LISTS } from './group-lists.ts';
import { GroupPaging } from './group-paging.tsx';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';
import { RejectAllButton } from './reject-all-button.tsx';

interface GroupResultsProps {
  readonly page: GroupPage | undefined;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly onSearch: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_SEARCH = 30;

export const GroupResults = (props: GroupResultsProps) => {
  const pageNumber = () => props.page?.pageNumber ?? 0;
  const pageCount = () => Math.max(1, props.page?.pageCount ?? 1);
  const status = () => {
    if (!props.page) return props.word('groups.loading');
    if (props.page.groups.length > 0) return '';
    const { list, query } = props.page;
    return query && (list === 'popular' || list === 'newest')
      ? props.word(`groups.empty.search.${GROUP_LISTS[list].number}`)
      : props.word('groups.empty');
  };
  return (
    <div class={styles['results']}>
      <Show
        when={props.page?.list === 'invitations' && props.page.groups.length > 0}
        fallback={
          <div class={styles['search']}>
            <ArtIcon name="group-search" title="" />
            <TextField
              type="search"
              label={props.word('groups.search')}
              longestText={LONGEST_SEARCH}
              onInput={props.onSearch}
            />
          </div>
        }
      >
        <RejectAllButton word={props.word} onReject={props.controls.members.declineAllInvitations} />
      </Show>
      <ul class={styles['rows']}>
        <For each={props.page?.groups ?? []}>
          {(group) => (
            <GroupRow group={group} controls={props.controls} word={props.word} onEnterRoom={props.onEnterRoom} />
          )}
        </For>
      </ul>
      <Show when={status()}>{(text) => <p class={styles['status']}>{text()}</p>}</Show>
      <GroupPaging
        pageNumber={pageNumber()}
        pageCount={pageCount()}
        groupCount={props.page?.groupCount ?? 0}
        word={props.word}
        onTurn={props.onTurn}
      />
    </div>
  );
};
