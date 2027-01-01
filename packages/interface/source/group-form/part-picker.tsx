import { type BadgeKit, type BadgePart, type BadgePiece, writePieceCode } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import editorStyles from './badge-editor.module.css';
import { NO_PART_ID } from './badge-pieces.ts';
import windowStyles from './group-window.module.css';
import styles from './part-picker.module.css';

interface PartPickerProps {
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly previewedPartId: number | undefined;
  readonly onPreview: (partId: number) => void;
  readonly onChoose: (partId: number) => void;
}

const CELL_SIZE = IS_TOUCH ? 44 : 43;
const NO_PART: BadgePart = { id: NO_PART_ID, codeId: 0, images: [] };

const describePart = ({ id }: BadgePart): string => (id === NO_PART_ID ? 'No symbol' : `Part ${id}`);

export const PartPicker = (props: PartPickerProps) => {
  const readText = useWindowTexts();
  loadPanelArt('plain-scrollbar');
  const parts = createMemo(() => (props.isBase ? props.badgeKit.bases : [NO_PART, ...props.badgeKit.symbols]));
  return (
    <div class={editorStyles['edit']}>
      <b class={editorStyles['symbolTitle']}>{readText('group.edit.badge.pick.symbol')}</b>
      <div class={[windowStyles['slot'], editorStyles['parts']]}>
        <div class={[scrollStyles['plain'], styles['parts']]}>
          <VirtualGrid entries={parts()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(part) => (
              <button
                class={styles['part']}
                type="button"
                aria-label={describePart(part())}
                aria-pressed={part().id === props.piece.partId ? 'true' : 'false'}
                data-previewed={part().id === props.previewedPartId ? '' : undefined}
                onPointerEnter={() => props.onPreview(part().id)}
                onClick={() => props.onChoose(part().id)}
              >
                <Show
                  when={writePieceCode(props.badgeKit, { ...props.piece, partId: part().id }, props.isBase)}
                  fallback={<span class={styles['empty']} />}
                >
                  {(code) => <GroupBadgeImage code={code()} />}
                </Show>
              </button>
            )}
          </VirtualGrid>
        </div>
      </div>
    </div>
  );
};
