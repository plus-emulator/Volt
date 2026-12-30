import type { Playback, Song } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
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

export const PlaylistFooter = (props: PlaylistFooterProps) => {
  const readText = useWindowTexts();
  return (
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
              <strong>
                {readText(
                  props.isOwn ? 'playlist.editor.text.now.playing.in.your.room' : 'infostand.jukebox.text.now.playing',
                )}
              </strong>
              <SongLines song={props.songs.get(playback().songId)} />
            </span>
          </>
        )}
      </Show>
      <Show when={!props.playback && props.trackCount > 0 && props.canPlay}>
        <span class={styles['start']}>
          <PushButton isMainAction onPress={() => props.onPlay()}>
            {readText('playlist.editor.button.play.now')}
          </PushButton>
        </span>
      </Show>
      <Show when={props.trackCount === 0}>
        <span class={styles['song']}>
          <strong>
            {props.isOwn ? readText('playlist.editor.add.songs.to.your.playlist') : 'This player holds no discs.'}
          </strong>
          <Show when={props.isOwn}>{readText('playlist.editor.text.click.song.to.choose.click.again.to.move')}</Show>
        </span>
      </Show>
    </div>
  );
};
