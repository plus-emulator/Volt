import { createEffect, createSignal, onSettled } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { LIST_RULES } from '../wired-list/list-rules.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import type { RoomLogSearch, WiredMenuControls } from '../wired-menu-controls.ts';
import styles from '../wired-list/wired-list.module.css';
import { repeatWhileVisible } from './repeat-request.ts';
import { ANY_KIND, RoomLogFilters } from './room-log-filters.tsx';
import { RoomLogLines } from './room-log-lines.tsx';
import { FIRST_PAGE } from '../wired-list/page-field.tsx';
import { WiredPager } from '../wired-list/wired-pager.tsx';

interface RoomLogWindowProps {
  readonly controls: WiredMenuControls;
  readonly onClose: () => void;
}

const MILLISECONDS_BETWEEN_REFRESHES = 2500;
const EVERYTHING: RoomLogSearch = { pageNumber: FIRST_PAGE, level: ANY_KIND, origin: ANY_KIND, query: '' };

export const RoomLogWindow = (props: RoomLogWindowProps) => {
  const text = useWiredTexts();
  const { commands, menu } = props.controls;
  const page = followSource(menu, ({ content }) => content.roomLog);
  const [search, setSearch] = createSignal(EVERYTHING);
  const [isRefreshing, setIsRefreshing] = createSignal(true);
  const change = (wanted: Partial<RoomLogSearch>): void => {
    const next = { ...search(), pageNumber: FIRST_PAGE, ...wanted };
    setSearch(next);
    commands.searchRoomLog(next);
  };
  onSettled(() => commands.searchRoomLog(EVERYTHING));
  createEffect(
    () => (isRefreshing() ? search() : undefined),
    (wanted) => {
      if (!wanted) return undefined;
      return repeatWhileVisible(() => commands.searchRoomLog(wanted), MILLISECONDS_BETWEEN_REFRESHES);
    },
  );
  return (
    <Panel title={text('wiredmenu.logs_overview.title')} rules={LIST_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <div class={styles['top']}>
          <p class={styles['note']}>{text('wiredmenu.logs_overview.info').replaceAll('<br>', '\n')}</p>
          <span class={styles['refreshing']}>
            <CheckField
              title={text('wiredmenu.logs_overview.auto_refresh')}
              isChecked={isRefreshing()}
              onChange={setIsRefreshing}
            />
          </span>
        </div>
        <RoomLogFilters search={search()} onChange={change} />
        <div class={styles['list']}>
          <RoomLogLines lines={page()?.lines ?? []} />
        </div>
        <WiredPager
          textKey="wiredmenu.logs_overview.bottom_text"
          countName="entries_count"
          page={page()}
          onTurn={(pageNumber) => change({ pageNumber })}
        />
      </div>
    </Panel>
  );
};
