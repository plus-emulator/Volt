import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import styles from './furniture-card.module.css';
import { SongCredits } from './song-credits.tsx';

interface DiscSongProps {
  readonly songId: number;
  readonly controls: MusicControls;
}

export const DiscSong = (props: DiscSongProps) => {
  const { music, requestOfferedSong } = props.controls;
  const songs = followSource(music, (source) => source.songs);
  createEffect(
    () => props.songId,
    (songId) => requestOfferedSong(String(songId)),
  );
  return (
    <div class={styles['song']}>
      <SongCredits song={songs().get(props.songId)} />
    </div>
  );
};
