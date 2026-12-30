import type { GroupListName, GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import etchedStyles from '../etched-box/etched-box.module.css';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import type { TextReader } from '../window-texts.tsx';
import { GroupPageTurner } from '../group-page-turner/group-page-turner.tsx';
import { SearchBox } from '../search-box/search-box.tsx';
import { GROUP_LISTS } from './group-lists.ts';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';
import { RejectAllButton } from './reject-all-button.tsx';

interface GroupResultsProps {
  readonly list: GroupListName;
  readonly page: GroupPage | undefined;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly onSearch: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_SEARCH = 30;

export const GroupResults = (props: GroupResultsProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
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
      <div class={styles['search']}>
        <SearchBox label={props.word('groups.search')} longestText={LONGEST_SEARCH} onInput={props.onSearch} />
      </div>
      <Show when={props.list === 'invitations'}>
        <RejectAllButton
          word={props.word}
          isDisabled={invitationCount() === 0}
          onReject={props.controls.members.declineAllInvitations}
        />
      </Show>
      <ul class={[etchedStyles['box'], styles['rows']]}>
        <For each={props.page?.groups ?? []}>
          {(group) => (
            <GroupRow group={group} controls={props.controls} word={props.word} onEnterRoom={props.onEnterRoom} />
          )}
        </For>
      </ul>
      <Show when={status()}>{(text) => <p class={styles['status']}>{text()}</p>}</Show>
      <div class={styles['paging']}>
        <GroupPageTurner
          pageNumber={pageNumber()}
          pageCount={pageCount()}
          text={props.word('groups.page', {
            page: pageNumber() + 1,
            pages: pageCount(),
            total: props.page?.groupCount ?? 0,
          })}
          word={props.word}
          onTurn={props.onTurn}
        />
      </div>
    </div>
  );
};
