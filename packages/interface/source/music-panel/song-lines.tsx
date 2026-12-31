import type { Song } from '@volt/world';
import styles from './song-lines.module.css';

export const SongLines = (props: { readonly song: Song | undefined }) => (
  <span class={styles['song']}>
    <span class={styles['title']}>{props.song?.title}</span>
    <span class={styles['creator']}>{props.song?.creator}</span>
  </span>
);
