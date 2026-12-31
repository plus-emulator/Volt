import type { Playlist, Song } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { MusicControls } from '../music-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChosenDisc } from './chosen-disc.tsx';
import styles from './music-panel.module.css';

interface OwnDiscsProps {
  readonly controls: MusicControls;
  readonly playlist: Playlist;
  readonly songs: ReadonlyMap<number, Song>;
}

const TILE_WIDTH = 91;
const TILE_HEIGHT = 104;

export const OwnDiscs = (props: OwnDiscsProps) => {
  const readText = useWindowTexts();
  const discs = followSource(props.controls.music, (music) => music.discs);
  const [chosenDiscId, setChosenDiscId] = createSignal<number | undefined>(undefined);
  const chosenDisc = () => discs().find(({ discId }) => discId === chosenDiscId());
  const isFull = () => props.playlist.tracks.length >= props.playlist.capacity;
  const add = (discId: number): void => {
    if (isFull()) return;
    props.controls.addDisc(discId);
    setChosenDiscId(undefined);
  };
  return (
    <Well>
      <section class={styles['pane']}>
        <h3 class={styles['band']} data-tone="discs">
          {readText('playlist.editor.my.music')}
        </h3>
        <div class={styles['discs']}>
          <VirtualGrid entries={discs()} cellWidth={TILE_WIDTH} cellHeight={TILE_HEIGHT}>
            {(disc) => {
              const title = () => props.songs.get(disc().songId)?.title ?? 'Unknown song';
              return (
                <IconCell
                  title={title()}
                  label={title()}
                  isSelected={disc().discId === chosenDiscId()}
                  onSelect={() => setChosenDiscId((chosen) => (chosen === disc().discId ? undefined : disc().discId))}
                  onChoose={() => add(disc().discId)}
                >
                  <span class={styles['picture']} />
                  <span class={styles['label']}>{title()}</span>
                </IconCell>
              );
            }}
          </VirtualGrid>
        </div>
        <ChosenDisc
          discId={chosenDisc()?.discId}
          song={props.songs.get(chosenDisc()?.songId ?? 0)}
          music={props.controls.music}
          hasDiscs={discs().length > 0}
          isFull={isFull()}
          onAdd={add}
        />
      </section>
    </Well>
  );
};
