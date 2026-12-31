import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { findSong } from './find-song.ts';
import { SongPreviewButton } from './song-preview-button.tsx';
import styles from './song-preview.module.css';

interface SongPreviewProps {
  readonly songKey: string;
  readonly controls: MusicControls;
}

export const SongPreview = (props: SongPreviewProps) => {
  const readText = useWindowTexts();
  const { music, requestOfferedSong } = props.controls;
  const songs = followSource(music, (source) => source.songs);
  const song = () => findSong(songs(), props.songKey);
  createEffect(
    () => (song() ? '' : props.songKey),
    (missingKey) => {
      if (missingKey) requestOfferedSong(missingKey);
    },
  );
  return (
    <div class={styles['bar']}>
      {readText('play_preview')}
      <SongPreviewButton song={song()} music={music} />
    </div>
  );
};
