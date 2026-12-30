import type { GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { TextField } from '../text-field/text-field.tsx';
import { GroupPaging } from './group-paging.tsx';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';

interface GroupResultsProps {
  readonly page: GroupPage | undefined;
  readonly controls: GroupControls;
  readonly word: GroupWord;
  readonly onSearch: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_SEARCH = 30;

export const GroupResults = (props: GroupResultsProps) => {
  const pageNumber = () => props.page?.pageNumber ?? 0;
  const pageCount = () => Math.max(1, props.page?.pageCount ?? 1);
  const status = () => {
    if (!props.page) return props.word('groups.loading', 'Loading groups…');
    return props.page.groups.length === 0 ? 'No groups found.' : '';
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
              label={props.word('groups.search', 'Search groups')}
              longestText={LONGEST_SEARCH}
              onInput={props.onSearch}
            />
          </div>
        }
      >
        <span class={styles['rejectAll']}>
          <ConfirmedButton
            title={props.word('groups.invitation.reject_all', 'Reject all')}
            question="Reject all group invitations?"
            consequence="These groups must invite you again before you can accept."
            onConfirm={props.controls.members.declineAllInvitations}
          />
        </span>
      </Show>
      <ul class={styles['rows']}>
        <For each={props.page?.groups ?? []}>
          {(group) => (
            <GroupRow group={group} controls={props.controls} word={props.word} onEnterRoom={props.onEnterRoom} />
          )}
        </For>
      </ul>
      <Show when={status()}>{(text) => <p class={styles['status']}>{text()}</p>}</Show>
      <GroupPaging pageNumber={pageNumber()} pageCount={pageCount()} word={props.word} onTurn={props.onTurn} />
    </div>
  );
};
