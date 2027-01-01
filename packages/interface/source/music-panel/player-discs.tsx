import type { Playlist } from '@volt/world';
import { followSource } from '../follow-source.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { DiscListProps } from './disc-list-props.ts';
import styles from './music-panel.module.css';
import { PlaylistFooter } from './playlist-footer.tsx';
import { PlaylistRow } from './playlist-row.tsx';

interface PlayerDiscsProps extends DiscListProps {
  readonly furnitureId: number;
}

const NO_TRACKS: Playlist['tracks'] = [];
const ROW_HEIGHT = 52;

export const PlayerDiscs = (props: PlayerDiscsProps) => {
  const readText = useWindowTexts();
  const tracks = followSource(props.controls.music, ({ playlist }) => playlist?.tracks ?? NO_TRACKS);
  const playback = followSource(props.controls.music, (music) => music.playback);
  const remove = (position: number): void => {
    props.controls.commands.removeDisc(position);
    props.onChoose(undefined);
  };
  const play = (): void => {
    const chosenPosition = tracks().findIndex(({ discId }) => discId === props.chosenDiscId);
    props.controls.commands.play(props.furnitureId, Math.max(0, chosenPosition));
  };
  return (
    <section class={styles['pane']}>
      <h3 class={styles['band']} data-tone="playlist">
        {readText('playlist.editor.playlist')}
      </h3>
      <div class={[styles['tracks'], scrollStyles['plain']]}>
        <VirtualGrid entries={tracks()} cellHeight={ROW_HEIGHT}>
          {(track, position) => (
            <PlaylistRow
              song={props.songs.get(track().songId)}
              isChosen={track().discId === props.chosenDiscId}
              isPlayed={position === playback()?.position}
              onChoose={() => props.onChoose(track().discId)}
              onRemove={() => remove(position)}
            />
          )}
        </VirtualGrid>
      </div>
      <PlaylistFooter
        playback={playback()}
        songs={props.songs}
        hasTracks={tracks().length > 0}
        onPlay={play}
        onStop={() => props.controls.commands.stop(props.furnitureId)}
      />
    </section>
  );
};
