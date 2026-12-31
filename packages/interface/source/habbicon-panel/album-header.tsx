import type { HabbiconSet } from '@volt/world';
import { createMemo } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './album-header.module.css';
import { FillBar } from './fill-bar.tsx';
import { measureAlbum } from './measure-collection.ts';

const AlbumCount = (props: { readonly label: string; readonly count: number }) => (
  <span class={styles['count']}>
    {props.label}
    <b>{props.count}</b>
  </span>
);

export const AlbumHeader = (props: { readonly sets: readonly HabbiconSet[] }) => {
  const readText = useWindowTexts();
  const album = createMemo(() => measureAlbum(props.sets));
  return (
    <header class={styles['header']}>
      <span class={styles['logo']}>
        <ArtIcon name="habbicon-album" title="" />
      </span>
      <div class={styles['about']}>
        <h3>{readText('habbicons.hud.title')}</h3>
        <p>{readText('habbicon_book.subtitle')}</p>
      </div>
      <div class={styles['counts']}>
        <AlbumCount label={readText('habbicons.owned.description')} count={album().owned} />
        <AlbumCount label={readText('habbicon_book.sets_completed')} count={album().completedSets} />
      </div>
      <div class={styles['progress']}>
        <span>
          <FillBar label={readText('habbicon_book.album_progress')} progress={album().collected} goal={album().total} />
        </span>
        <b>{readText('habbicon_book.album_progress.count', { collected: album().collected, total: album().total })}</b>
      </div>
    </header>
  );
};
