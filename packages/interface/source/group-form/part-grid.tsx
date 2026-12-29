import { type BadgeKit, type BadgePart, type BadgePiece, writePieceCode } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './badge-editor.module.css';
import { NO_PART_ID } from './badge-pieces.ts';

interface PartGridProps {
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
  readonly onChoose: (partId: number) => void;
}

const CELL_SIZE = 52;
const NO_PART: BadgePart = { id: NO_PART_ID, codeId: 0, images: [] };

const describePart = ({ id }: BadgePart): string => (id === NO_PART_ID ? 'No symbol' : `Part ${id}`);

export const PartGrid = (props: PartGridProps) => {
  const parts = createMemo(() => (props.isBase ? props.badgeKit.bases : [NO_PART, ...props.badgeKit.symbols]));
  return (
    <div class={styles['parts']}>
      <VirtualGrid entries={parts()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
        {(part) => (
          <IconCell
            title={describePart(part())}
            label={describePart(part())}
            isSelected={part().id === props.piece.partId}
            onSelect={() => props.onChoose(part().id)}
          >
            <Show
              when={writePieceCode(props.badgeKit, { ...props.piece, partId: part().id }, props.isBase)}
              fallback="None"
            >
              {(code) => <GroupBadgeImage code={code()} loadBadgeImage={props.loadBadgeImage} />}
            </Show>
          </IconCell>
        )}
      </VirtualGrid>
    </div>
  );
};
