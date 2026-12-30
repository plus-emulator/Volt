import type { Playlist, Song } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { PlaylistFooter } from './playlist-footer.tsx';
import { TrackList } from './track-list.tsx';

interface PlayerDiscsProps {
  readonly furnitureId: number;
  readonly controls: MusicControls;
  readonly playlist: Playlist;
  readonly songs: ReadonlyMap<number, Song>;
  readonly canPlay: boolean;
  readonly isOwn: boolean;
}

export const PlayerDiscs = (props: PlayerDiscsProps) => {
  const readText = useWindowTexts();
  const playback = followSource(props.controls.music, (music) => music.playback);
  return (
    <Well>
      <section class={styles['pane']}>
        <h3 class={styles['band']} data-tone="playlist">
          {readText('playlist.editor.playlist')}
          <small>{`${props.playlist.tracks.length} of ${props.playlist.capacity} discs`}</small>
        </h3>
        <TrackList
          furnitureId={props.furnitureId}
          controls={props.controls}
          tracks={props.playlist.tracks}
          songs={props.songs}
          playedPosition={playback()?.position}
          canPlay={props.canPlay}
          isOwn={props.isOwn}
        />
        <PlaylistFooter
          playback={playback()}
          songs={props.songs}
          trackCount={props.playlist.tracks.length}
          canPlay={props.canPlay}
          isOwn={props.isOwn}
          onPlay={() => props.controls.play(props.furnitureId, 0)}
          onStop={() => props.controls.stop(props.furnitureId)}
        />
      </section>
    </Well>
  );
};
