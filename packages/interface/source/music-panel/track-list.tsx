import type { MusicTrack, Song } from '@volt/world';
import { type Accessor, type Element as SolidElement, Show } from 'solid-js';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './music-panel.module.css';

interface ListedTrack extends MusicTrack {
  readonly position: number;
}

interface TrackListProps {
  readonly title: string;
  readonly tracks: readonly MusicTrack[];
  readonly songs: ReadonlyMap<number, Song>;
  readonly emptyText: string;
  readonly playedPosition?: number | undefined;
  readonly children: (track: Accessor<ListedTrack>, songTitle: Accessor<string>) => SolidElement;
}

const ROW_HEIGHT = 45;
const WELL_EDGES = 8;

export const TrackList = (props: TrackListProps) => {
  const listedTracks = () => props.tracks.map((track, position): ListedTrack => ({ ...track, position }));
  return (
    <section class={styles['list']}>
      <h3 class={styles['heading']}>{props.title}</h3>
      <Show when={props.tracks.length > 0} fallback={<p>{props.emptyText}</p>}>
        <div
          class={styles['tracks']}
          style={{ '--tracks-height': `${props.tracks.length * ROW_HEIGHT + WELL_EDGES}px` }}
        >
          <Well>
            <VirtualGrid entries={listedTracks()} cellHeight={ROW_HEIGHT}>
              {(track) => {
                const song = () => props.songs.get(track().songId);
                const title = () => song()?.title ?? 'Unknown song';
                return (
                  <div
                    class={styles['track']}
                    aria-current={track().position === props.playedPosition ? 'true' : undefined}
                  >
                    <span class={styles['song']}>
                      <strong class={styles['name']}>{title()}</strong>
                      <span class={styles['name']}>{song()?.creator}</span>
                    </span>
                    {props.children(track, title)}
                  </div>
                );
              }}
            </VirtualGrid>
          </Well>
        </div>
      </Show>
    </section>
  );
};
