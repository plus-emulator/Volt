import type { Playback, Song } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { DiscPicture } from './disc-picture.tsx';
import styles from './playlist-footer.module.css';
import { SongLines } from './song-lines.tsx';

interface PlaylistFooterProps {
  readonly playback: Playback | undefined;
  readonly songs: ReadonlyMap<number, Song>;
  readonly hasTracks: boolean;
  readonly onPlay: () => void;
  readonly onStop: () => void;
}

export const PlaylistFooter = (props: PlaylistFooterProps) => {
  const readText = useWindowTexts();
  const startOrInvite = () => (
    <Show
      when={props.hasTracks}
      fallback={
        <>
          <DiscPicture song={undefined} />
          <span class={styles['lines']}>
            <strong>{readText('playlist.editor.add.songs.to.your.playlist')}</strong>
            {readText('playlist.editor.text.click.song.to.choose.click.again.to.move')}
          </span>
        </>
      }
    >
      <span class={styles['start']}>
        <LookButton look="thick" onPress={props.onPlay}>
          {readText('playlist.editor.button.play.now')}
        </LookButton>
      </span>
    </Show>
  );
  return (
    <div class={styles['footer']} aria-live="polite">
      <Show when={props.playback} fallback={startOrInvite()}>
        {(playback) => (
          <>
            <span class={styles['stop']}>
              <PushButton label="Stop the music" onPress={props.onStop}>
                <ArtIcon name="music-stop" title="" />
              </PushButton>
            </span>
            <span class={styles['lines']}>
              <strong>{readText('playlist.editor.text.now.playing.in.your.room')}</strong>
              <SongLines song={props.songs.get(playback().songId)} />
            </span>
          </>
        )}
      </Show>
    </div>
  );
};
