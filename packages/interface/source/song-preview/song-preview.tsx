import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { findSong } from './find-song.ts';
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
  createEffect(
    () => song()?.id,
    () => music.endPreview,
  );
  const startPreview = (): void => {
    const offeredSong = song();
    if (offeredSong) music.startPreview(offeredSong, performance.now());
  };
  return (
    <div class={styles['bar']}>
      {readText('play_preview')}
      <PushButton isDisabled={!song()} onPress={startPreview}>
        {readText('play_preview_button')}
      </PushButton>
    </div>
  );
};
