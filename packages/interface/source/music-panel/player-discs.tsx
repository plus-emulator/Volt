import type { Playlist, Song } from '@volt/world';
import { Show } from 'solid-js';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TrackList } from './track-list.tsx';

interface PlayerDiscsProps {
  readonly furnitureId: number;
  readonly controls: MusicControls;
  readonly playlist: Playlist;
  readonly songs: ReadonlyMap<number, Song>;
  readonly playedPosition: number | undefined;
  readonly canPlay: boolean;
  readonly isOwn: boolean;
}

export const PlayerDiscs = (props: PlayerDiscsProps) => (
  <TrackList
    title={`Playlist, ${props.playlist.tracks.length} of ${props.playlist.capacity} discs`}
    tracks={props.playlist.tracks}
    songs={props.songs}
    emptyText="This player holds no discs."
    playedPosition={props.playedPosition}
  >
    {(track, songTitle) => (
      <>
        <Show when={props.canPlay}>
          <PushButton
            label={`Play ${songTitle()}`}
            onPress={() => props.controls.play(props.furnitureId, track().position)}
          >
            Play
          </PushButton>
        </Show>
        <Show when={props.isOwn}>
          <PushButton label={`Take out ${songTitle()}`} onPress={() => props.controls.removeDisc(track().position)}>
            Take out
          </PushButton>
        </Show>
      </>
    )}
  </TrackList>
);
