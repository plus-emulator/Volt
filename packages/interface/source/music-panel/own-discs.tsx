import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { DiscCell } from './disc-cell.tsx';
import type { DiscListProps } from './disc-list-props.ts';
import styles from './music-panel.module.css';
import { PreviewNotice } from './preview-notice.tsx';
import { ShopInvitation } from './shop-invitation.tsx';

interface OwnDiscsProps extends DiscListProps {
  readonly onOpenShop: () => void;
}

const CELL_WIDTH = 91;
const CELL_HEIGHT = 104;
const FEW_DISCS = 6;

export const OwnDiscs = (props: OwnDiscsProps) => {
  const readText = useWindowTexts();
  const { commands, music, previewer } = props.controls;
  const discs = followSource(music, (source) => source.discs);
  const preview = followSource(previewer, (source) => source.preview);
  const playingPreview = () => (preview()?.hasBegun ? preview() : undefined);
  const choose = (discId: number | undefined): void => {
    if (discId !== props.chosenDiscId) previewer.end();
    props.onChoose(discId);
  };
  const add = (discId: number): void => {
    commands.addDisc(discId);
    choose(undefined);
  };
  return (
    <section class={styles['pane']}>
      <h3 class={styles['band']} data-tone="discs">
        {readText('playlist.editor.my.music')}
      </h3>
      <div class={[styles['discs'], scrollStyles['plain']]}>
        <VirtualGrid entries={discs()} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
          {(disc) => (
            <DiscCell
              song={props.songs.get(disc().songId)}
              previewer={previewer}
              isChosen={disc().discId === props.chosenDiscId}
              preview={disc().songId === preview()?.songId ? preview() : undefined}
              onChoose={() => choose(disc().discId)}
              onAdd={() => add(disc().discId)}
            />
          )}
        </VirtualGrid>
      </div>
      <Show
        when={playingPreview()}
        fallback={
          <Show when={discs().length <= FEW_DISCS}>
            <ShopInvitation onOpenShop={props.onOpenShop} />
          </Show>
        }
      >
        {(playing) => <PreviewNotice song={props.songs.get(playing().songId)} onStop={previewer.end} />}
      </Show>
    </section>
  );
};
