import type { Playback, Song } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface PlaylistFooterProps {
  readonly playback: Playback | undefined;
  readonly songs: ReadonlyMap<number, Song>;
  readonly trackCount: number;
  readonly canPlay: boolean;
  readonly isOwn: boolean;
  readonly onPlay: () => void;
  readonly onStop: () => void;
}

export const PlaylistFooter = (props: PlaylistFooterProps) => (
  <div class={styles['footer']} aria-live="polite">
    <Show when={props.playback}>
      {(playback) => (
        <>
          <Show when={props.canPlay}>
            <span class={styles['stop']}>
              <PushButton label="Stop the music" onPress={() => props.onStop()}>
                <ArtIcon name="music-stop" title="Stop" />
              </PushButton>
            </span>
          </Show>
          <span class={styles['song']}>
            <strong>Now playing in this room</strong>
            <SongLines song={props.songs.get(playback().songId)} />
          </span>
        </>
      )}
    </Show>
    <Show when={!props.playback && props.trackCount > 0 && props.canPlay}>
      <span class={styles['start']}>
        <PushButton isMainAction onPress={() => props.onPlay()}>
          Play now
        </PushButton>
      </span>
    </Show>
    <Show when={props.trackCount === 0}>
      <span class={styles['song']}>
        <strong>{props.isOwn ? 'Add songs to your playlist' : 'This player holds no discs.'}</strong>
        <Show when={props.isOwn}>Choose a disc under My music, then press Add to playlist.</Show>
      </span>
    </Show>
  </div>
);
