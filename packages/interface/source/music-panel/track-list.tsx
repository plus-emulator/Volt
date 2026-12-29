import type { MusicTrack, Song } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface ListedTrack extends MusicTrack {
  readonly position: number;
}

interface TrackListProps {
  readonly furnitureId: number;
  readonly controls: MusicControls;
  readonly tracks: readonly MusicTrack[];
  readonly songs: ReadonlyMap<number, Song>;
  readonly playedPosition: number | undefined;
  readonly canPlay: boolean;
  readonly isOwn: boolean;
}

const ROW_HEIGHT = 52;

export const TrackList = (props: TrackListProps) => {
  const listedTracks = () => props.tracks.map((track, position): ListedTrack => ({ ...track, position }));
  return (
    <div class={styles['tracks']}>
      <VirtualGrid entries={listedTracks()} cellHeight={ROW_HEIGHT}>
        {(track) => {
          const song = () => props.songs.get(track().songId);
          const title = () => song()?.title ?? 'Unknown song';
          return (
            <div class={styles['track']} aria-current={track().position === props.playedPosition ? 'true' : undefined}>
              <span class={styles['disc']} />
              <SongLines song={song()} />
              <Show when={props.canPlay}>
                <PushButton
                  label={`Play ${title()}`}
                  onPress={() => props.controls.play(props.furnitureId, track().position)}
                >
                  <ArtIcon name="music-play" title="Play" />
                </PushButton>
              </Show>
              <Show when={props.isOwn}>
                <PushButton label={`Take out ${title()}`} onPress={() => props.controls.removeDisc(track().position)}>
                  <ArtIcon name="music-take-out" title="Take out" />
                </PushButton>
              </Show>
            </div>
          );
        }}
      </VirtualGrid>
    </div>
  );
};
