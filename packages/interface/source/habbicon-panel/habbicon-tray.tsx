import { createMemo } from 'solid-js';
import { groupOwnedHabbicons } from '../group-habbicons.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { groupFavourites, type HabbiconBook } from './create-habbicon-book.ts';
import type { HabbiconChoice } from './habbicon-grid.tsx';
import styles from './habbicon-tray.module.css';
import { TrayRows } from './tray-rows.tsx';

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
      ? groupOwnedHabbicons(props.book.sets(), props.book.findSetTitle)
      : groupFavourites(props.book, readText('habbicons.favourites.title')),
  );
  const count = () => groups().reduce((sum, { habbicons }) => sum + habbicons.length, 0);
  return (
    <article class={styles['tray']}>
      <h3>{readText(keys().title)}</h3>
      <p>{count() > 0 ? readText(keys().summary, { count: count() }) : readText(keys().empty)}</p>
      <TrayRows shownGroups={groups()} choice={props.choice} />
    </article>
  );
};
