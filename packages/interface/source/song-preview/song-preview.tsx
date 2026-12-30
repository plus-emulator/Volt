import type { Song } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE, writeClockPart } from '../write-duration.ts';
import styles from './song-preview.module.css';

interface SongPreviewProps {
  readonly songKey: string;
  readonly controls: MusicControls;
}

const measureSong = ({ milliseconds }: Song) => {
  const seconds = Math.floor(milliseconds / MILLISECONDS_PER_SECOND);
  return { min: Math.floor(seconds / SECONDS_PER_MINUTE), sec: writeClockPart(seconds % SECONDS_PER_MINUTE) };
};

export const SongPreview = (props: SongPreviewProps) => {
  const readText = useWindowTexts();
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
          <span>
            {knownSong().title} · {knownSong().creator}
          </span>
          <div class={styles['player']}>
            <span>{readText('catalog.song.length', measureSong(knownSong()))}</span>
            <span class={styles['caption']}>{readText('play_preview')}</span>
            <Show
              when={previewedId() === knownSong().id}
              fallback={
                <PushButton onPress={() => music.startPreview(knownSong(), performance.now())}>
                  {readText('play_preview_button')}
                </PushButton>
              }
            >
              <PushButton onPress={music.endPreview}>Stop</PushButton>
            </Show>
          </div>
        </div>
      )}
    </Show>
  );
};
