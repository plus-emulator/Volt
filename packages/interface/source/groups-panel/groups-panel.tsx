import type { GroupListName, GroupOrder, GroupSearch } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { GROUP_LISTS } from './group-lists.ts';
import { GroupNavigation } from './group-navigation.tsx';
import { GroupResults } from './group-results.tsx';
import { GroupSearchBar } from './group-search-bar.tsx';
import styles from './groups-panel.module.css';

interface GroupsPanelProps {
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onClose: () => void;
}

export const GroupsPanel = (props: GroupsPanelProps) => {
  loadPanelArt('groups', 'people');
  const { commands, groups } = props.controls;
  const [list, setList] = createSignal<GroupListName>(groups.invitationCount > 0 ? 'invitations' : 'joined');
  const [order, setOrder] = createSignal<GroupOrder>('name');
  const [query, setQuery] = createSignal('');
  const page = followSource(groups, (source) => source.page);
  const shownPage = () => (page()?.list === list() ? page() : undefined);

  const describeSearch = (pageNumber: number): GroupSearch => ({
    list: list(),
    query: query(),
    order: GROUP_LISTS[list()].hasOrder ? order() : 'name',
    pageNumber,
  });

  followSearch(() => describeSearch(0), commands.search);
  onCleanup(groups.closePage);

  return (
    <Panel title="Groups" onClose={props.onClose}>
      <div class={styles['groups']}>
        <header class={styles['header']}>
          <strong class={styles['title']}>{GROUP_LISTS[list()].title}</strong>
          <span>{GROUP_LISTS[list()].description}</span>
        </header>
        <GroupNavigation chosen={list()} controls={props.controls} onChoose={setList} />
        <div class={styles['results']}>
          <GroupSearchBar
            hasOrder={GROUP_LISTS[list()].hasOrder}
            order={order()}
            onOrder={setOrder}
            onSearch={setQuery}
          />
          <Show when={shownPage()} fallback={<p>Loading groups…</p>}>
            {(shown) => (
              <GroupResults
                page={shown()}
                controls={props.controls}
                onEnterRoom={props.onEnterRoom}
                onTurn={(pageNumber) => commands.search(describeSearch(pageNumber))}
              />
            )}
          </Show>
        </div>
      </div>
    </Panel>
  );
};
