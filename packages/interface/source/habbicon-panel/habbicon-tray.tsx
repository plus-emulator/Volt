import { createMemo, For } from 'solid-js';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { groupFavourites, groupOwned, type HabbiconBook } from './create-habbicon-book.ts';
import { type HabbiconChoice, HabbiconGrid } from './habbicon-grid.tsx';
import styles from './habbicon-tray.module.css';

export type TrayName = 'owned' | 'favourites';

interface HabbiconTrayProps {
  readonly shown: TrayName;
  readonly book: HabbiconBook;
  readonly choice: HabbiconChoice;
}

const TRAY_KEYS = {
  owned: {
    title: 'habbicon_book.tab.owned',
    summary: 'habbicon_book.tray.owned.summary',
    empty: 'habbicon_book.tray.empty.owned',
  },
  favourites: {
    title: 'habbicon_book.tab.favourited',
    summary: 'habbicon_book.tray.favourited.summary',
    empty: 'habbicon_book.tray.empty.favourited',
  },
} as const;

export const HabbiconTray = (props: HabbiconTrayProps) => {
  const readText = useWindowTexts();
  const keys = () => TRAY_KEYS[props.shown];
  const groups = createMemo(() =>
    props.shown === 'owned'
      ? groupOwned(props.book)
      : groupFavourites(props.book, readText('habbicons.favourites.title')),
  );
  const count = () => groups().reduce((sum, { habbicons }) => sum + habbicons.length, 0);
  return (
    <article class={styles['tray']}>
      <h3>{readText(keys().title)}</h3>
      <p>{count() > 0 ? readText(keys().summary, { count: count() }) : readText(keys().empty)}</p>
      <div class={[styles['groups'], scrollStyles['thin']]}>
        <For each={groups()} keyed={({ id }) => id}>
          {(group) => (
            <section class={styles['group']}>
              <b>{group().title}</b>
              <HabbiconGrid habbicons={group().habbicons} choice={props.choice} />
            </section>
          )}
        </For>
      </div>
    </article>
  );
};
