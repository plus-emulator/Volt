import type { Playlist, Song } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TrackList } from './track-list.tsx';

interface OwnDiscsProps {
  readonly controls: MusicControls;
  readonly playlist: Playlist;
  readonly songs: ReadonlyMap<number, Song>;
}

export const OwnDiscs = (props: OwnDiscsProps) => {
  const discs = followSource(props.controls.music, (music) => music.discs);
  const isFull = () => props.playlist.tracks.length >= props.playlist.capacity;
  return (
    <TrackList title="Your discs" tracks={discs()} songs={props.songs} emptyText="You have no discs in your inventory.">
      {(track, songTitle) => (
        <PushButton
          label={`Add ${songTitle()}`}
          isDisabled={isFull()}
          onPress={() => props.controls.addDisc(track().discId)}
        >
          Add
        </PushButton>
      )}
    </TrackList>
  );
};
