import type { Avatar, NewThingId } from '@volt/world';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { RoomView } from '../room-view.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';

const CELL_WIDTH = 80;
const CELL_HEIGHT = 104;

interface NamedFigure extends Pick<Avatar, 'figure' | 'kind' | 'name'> {
  readonly id: number;
}

interface FigureGridProps {
  readonly figures: readonly NamedFigure[];
  readonly newIds?: ReadonlySet<NewThingId>;
  readonly selectedId: number | undefined;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onSelect: (id: number) => void;
  readonly onChoose?: (id: number) => void;
}

export const FigureGrid = (props: FigureGridProps) => (
  <VirtualGrid entries={props.figures} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
    {(entry) => (
      <IconCell
        title={entry().name}
        label={entry().name}
        isNew={props.newIds?.has(entry().id)}
        isSelected={entry().id === props.selectedId}
        onSelect={() => props.onSelect(entry().id)}
        onChoose={() => props.onChoose?.(entry().id)}
      >
        <FigureImage avatar={entry()} loadFigureImage={props.loadFigureImage} />
      </IconCell>
    )}
  </VirtualGrid>
);
