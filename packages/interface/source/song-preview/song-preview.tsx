import type { Song } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './song-preview.module.css';

interface SongPreviewProps {
  readonly songKey: string;
  readonly controls: MusicControls;
}

const SECONDS_PER_MINUTE = 60;
const MILLISECONDS_PER_SECOND = 1000;

const describeSong = ({ creator, milliseconds, title }: Song): string => {
  const seconds = Math.floor(milliseconds / MILLISECONDS_PER_SECOND);
  const clockSeconds = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${title} by ${creator}, ${Math.floor(seconds / SECONDS_PER_MINUTE)}:${clockSeconds}`;
};

export const SongPreview = (props: SongPreviewProps) => {
  const { music, requestOfferedSong } = props.controls;
  const songs = followSource(music, (source) => source.songs);
  const previewedId = followSource(music, ({ preview }) => preview?.songId);
  const song = () =>
    songs().get(Number(props.songKey)) ??
    songs()
      .values()
      .find(({ code }) => code === props.songKey);
  createEffect(
    () => (song() ? '' : props.songKey),
    (missingKey) => {
      if (missingKey) requestOfferedSong(missingKey);
    },
  );
  createEffect(
    () => props.songKey,
    () => music.endPreview,
  );
  return (
    <Show when={song()}>
      {(knownSong) => (
        <div class={styles['preview']}>
          <span>{describeSong(knownSong())}</span>
          <Show
            when={previewedId() === knownSong().id}
            fallback={
              <PushButton onPress={() => music.startPreview(knownSong(), performance.now())}>Listen</PushButton>
            }
          >
            <PushButton onPress={music.endPreview}>Stop</PushButton>
          </Show>
        </div>
      )}
    </Show>
  );
};
