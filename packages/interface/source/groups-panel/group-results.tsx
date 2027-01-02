import type { GroupListName, GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import etchedStyles from '../etched-box/etched-box.module.css';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts, useWording } from '../window-texts.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { nameReason } from '../announcement-list/name-reason.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { SearchBox } from '../search-box/search-box.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { GROUP_LISTS } from './group-lists.ts';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';

interface GroupResultsProps {
  readonly list: GroupListName;
  readonly page: GroupPage | undefined;
  readonly isLoading: boolean;
  readonly controls: GroupControls;
  readonly onSearch: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_SEARCH = 30;

const createListStatus = (props: Pick<GroupResultsProps, 'isLoading' | 'page'>): (() => string) => {
  const readText = useWindowTexts();
  const write = useWording();
  return () => {
    if (props.isLoading || !props.page) return readText('groups.loading');
    const { groups, list, query, refusal } = props.page;
    if (refusal !== undefined) return write(nameReason(`groups.result.${refusal}`));
    if (groups.length > 0) return '';
    return query && (list === 'popular' || list === 'newest')
      ? readText(`groups.empty.search.${GROUP_LISTS[list].number}`)
      : readText('groups.empty');
  };
};

const GroupRows = (props: Omit<GroupResultsProps, 'onSearch' | 'onTurn'>) => (
  <div class={[etchedStyles['box'], styles['box']]} inert={props.isLoading}>
    <Show when={props.page && `${props.page.list}/${props.page.query}/${props.page.pageNumber}`} keyed>
      <ul class={[scrollStyles['thin'], styles['rows']]}>
        <For each={props.page?.groups ?? []} keyed={({ id }) => id}>
          {(group) => (
            <GroupRow list={props.list} group={group()} controls={props.controls} onEnterRoom={props.onEnterRoom} />
          )}
        </For>
      </ul>
    </Show>
  </div>
);

export const GroupResults = (props: GroupResultsProps) => {
  const readText = useWindowTexts();
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  const isDecliningAll = followSource(props.controls.invitations, (invitations) => invitations.isDecliningAll);
  const pageNumber = () => props.page?.pageNumber ?? 0;
  const pageCount = () => Math.max(1, props.page?.pageCount ?? 1);
  const status = createListStatus(props);
  return (
    <div class={styles['results']}>
      <div class={styles['search']}>
        <Show when={props.list} keyed>
          <SearchBox label={readText('groups.search')} longestText={LONGEST_SEARCH} onInput={props.onSearch} />
        </Show>
      </div>
      <Show when={props.list === 'invitations'}>
        <span class={styles['rejectAll']} data-part="danger">
          <ConfirmedButton
            title={readText('groups.invitation.reject_all')}
            question={readText('groups.invitation.reject_all.title')}
            consequence={readText('groups.invitation.reject_all.confirm')}
            isDisabled={invitationCount() === 0 || isDecliningAll()}
            onConfirm={props.controls.members.declineAllInvitations}
          />
        </span>
      </Show>
      <GroupRows {...props} />
      <Show when={status()}>{(text) => <p class={styles['status']}>{text()}</p>}</Show>
      <div class={styles['paging']}>
        <PageTurner
          isDisabled={props.isLoading}
          pageNumber={pageNumber()}
          pageCount={pageCount()}
          hotelText={readText('groups.page', {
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
