import type { GroupListName, GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import etchedStyles from '../etched-box/etched-box.module.css';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { type TextReader, useWording } from '../window-texts.tsx';
import { nameReason } from '../announcement-list/name-reason.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { SearchBox } from '../search-box/search-box.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { GROUP_LISTS } from './group-lists.ts';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';
import { RejectAllButton } from './reject-all-button.tsx';

interface GroupResultsProps {
  readonly list: GroupListName;
  readonly page: GroupPage | undefined;
  readonly isLoading: boolean;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly onSearch: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_SEARCH = 30;

const createListStatus = (props: Pick<GroupResultsProps, 'isLoading' | 'page' | 'word'>): (() => string) => {
  const write = useWording();
  return () => {
    if (props.isLoading || !props.page) return props.word('groups.loading');
    const { groups, list, query, refusal } = props.page;
    if (refusal !== undefined) return write(nameReason(`groups.result.${refusal}`));
    if (groups.length > 0) return '';
    return query && (list === 'popular' || list === 'newest')
      ? props.word(`groups.empty.search.${GROUP_LISTS[list].number}`)
      : props.word('groups.empty');
  };
};

const GroupRows = (props: Omit<GroupResultsProps, 'onSearch' | 'onTurn'>) => (
  <div class={[etchedStyles['box'], styles['box']]} inert={props.isLoading}>
    <Show when={props.page && `${props.page.list}/${props.page.query}/${props.page.pageNumber}`} keyed>
      <ul class={[scrollStyles['thin'], styles['rows']]}>
        <For each={props.page?.groups ?? []} keyed={({ id }) => id}>
          {(group) => (
            <GroupRow
              list={props.list}
              group={group()}
              controls={props.controls}
              word={props.word}
              onEnterRoom={props.onEnterRoom}
            />
          )}
        </For>
      </ul>
    </Show>
  </div>
);

export const GroupResults = (props: GroupResultsProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  const isDecliningAll = followSource(props.controls.invitations, (invitations) => invitations.isDecliningAll);
  const pageNumber = () => props.page?.pageNumber ?? 0;
  const pageCount = () => Math.max(1, props.page?.pageCount ?? 1);
  const status = createListStatus(props);
  return (
    <div class={styles['results']}>
      <div class={styles['search']}>
        <Show when={props.list} keyed>
          <SearchBox label={props.word('groups.search')} longestText={LONGEST_SEARCH} onInput={props.onSearch} />
        </Show>
      </div>
      <Show when={props.list === 'invitations'}>
        <RejectAllButton
          word={props.word}
          isDisabled={invitationCount() === 0 || isDecliningAll()}
          onReject={props.controls.members.declineAllInvitations}
        />
      </Show>
      <GroupRows {...props} />
      <Show when={status()}>{(text) => <p class={styles['status']}>{text()}</p>}</Show>
      <div class={styles['paging']}>
        <PageTurner
          isDisabled={props.isLoading}
          pageNumber={pageNumber()}
          pageCount={pageCount()}
          hotelText={props.word('groups.page', {
            page: pageNumber() + 1,
            pages: pageCount(),
            total: props.page?.groupCount ?? 0,
          })}
          onTurn={props.onTurn}
        />
      </div>
    </div>
  );
};
