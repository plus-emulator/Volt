import type { Avatar, NewThingId } from '@volt/world';
import { Show, useContext } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { PainterProvider } from '../painters.ts';
import { RarityMark } from '../rarity-mark/rarity-mark.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './figure-grid.module.css';

interface NamedFigure extends Pick<Avatar, 'figure' | 'kind' | 'name'> {
  readonly id: number;
  readonly plantRarity?: number | undefined;
  readonly petPosture?: string | undefined;
}

interface FigureGridProps<Figure> {
  readonly figures: readonly Figure[];
  readonly newIds?: ReadonlySet<NewThingId>;
  readonly selectedId: number | undefined;
  readonly onSelect: (id: number) => void;
  readonly onChoose?: (figure: Figure) => void;
  readonly onPull?: (figure: Figure) => void;
}

export const FigureGrid = <Figure extends NamedFigure>(props: FigureGridProps<Figure>) => {
  const { loadCompanionHead } = useContext(PainterProvider);
  return (
    <VirtualGrid entries={props.figures} cellWidth={FRAMED_SIZE} cellHeight={FRAMED_SIZE}>
      {(entry) => (
        <IconCell
          title={entry().name}
          label={entry().name}
          isFramed
          isNew={props.newIds?.has(entry().id)}
          isSelected={entry().id === props.selectedId}
          onSelect={() => props.onSelect(entry().id)}
          onChoose={() => props.onChoose?.(entry())}
          onPull={props.onPull && (() => props.onPull?.(entry()))}
        >
          <span class={styles['figure']} data-kind={entry().kind}>
            <FigureImage avatar={entry()} petPosture={entry().petPosture} loadFigureImage={loadCompanionHead} />
          </span>
          <Show when={entry().plantRarity !== undefined}>
            <RarityMark level={entry().plantRarity ?? 0} />
          </Show>
        </IconCell>
      )}
    </VirtualGrid>
  );
};
