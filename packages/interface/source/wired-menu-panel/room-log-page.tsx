import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import type { RoomLogSearch } from '../wired-menu-controls.ts';
import { countPages } from '../count-pages.ts';
import { RoomLogFilters } from './room-log-filters.tsx';
import { RoomLogLines } from './room-log-lines.tsx';
import styles from './wired-menu-panel.module.css';
import { ANY_KIND } from './room-log-kinds.ts';
import type { WiredPageProps } from './wired-page-props.ts';

const FIRST_PAGE = 1;
const TYPING_PAUSE_MILLISECONDS = 300;
export const RoomLogPage = (props: WiredPageProps) => {
  const { commands, menu } = props.controls;
  const roomLog = followSource(menu, ({ content }) => content.roomLog);
  const [search, setSearch] = createSignal<RoomLogSearch>({
    pageNumber: FIRST_PAGE,
    level: ANY_KIND,
    origin: ANY_KIND,
    words: '',
  });
  const change = (wanted: Partial<RoomLogSearch>): void => {
    setSearch((previous) => ({ ...previous, pageNumber: FIRST_PAGE, ...wanted }));
  };
  createEffect(search, (wanted) => {
    const timer = setTimeout(() => commands.searchRoomLog(wanted), TYPING_PAUSE_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  return (
    <div class={styles['page']}>
      <RoomLogFilters search={search()} onChange={change} />
      <Show when={roomLog()} fallback={<p class={styles['text']}>Loading the log…</p>}>
        {(page) => (
          <>
            <RoomLogLines lines={page().lines} />
            <PageTurner
              pageNumber={page().pageNumber - FIRST_PAGE}
              pageCount={countPages(page())}
              onTurn={(pageNumber) => change({ pageNumber: pageNumber + FIRST_PAGE })}
            />
          </>
        )}
      </Show>
    </div>
  );
};
