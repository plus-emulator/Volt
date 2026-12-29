import type { Song } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SECONDS_PER_MINUTE, writeClockPart } from '../write-duration.ts';
import styles from './song-preview.module.css';

interface SongPreviewProps {
  readonly songKey: string;
  readonly controls: MusicControls;
}

const describeSong = ({ creator, milliseconds, title }: Song): string => {
  const seconds = Math.floor(milliseconds / MILLISECONDS_PER_SECOND);
  return `${title} by ${creator}, ${Math.floor(seconds / SECONDS_PER_MINUTE)}:${writeClockPart(seconds % SECONDS_PER_MINUTE)}`;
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
