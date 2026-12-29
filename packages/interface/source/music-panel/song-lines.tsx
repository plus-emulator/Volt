import type { Song } from '@volt/world';
import styles from './music-panel.module.css';

export const SongLines = (props: { readonly song: Song | undefined }) => (
  <span class={styles['song']}>
    <strong class={styles['title']}>{props.song?.title ?? 'Unknown song'}</strong>
    <span class={styles['creator']}>{props.song?.creator}</span>
  </span>
);
