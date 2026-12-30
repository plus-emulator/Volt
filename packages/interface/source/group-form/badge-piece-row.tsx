import { type BadgeKit, type BadgePiece, writePieceCode } from '@volt/world';
import { Show } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import cellStyles from './color-cells.module.css';
import styles from './badge-piece-row.module.css';
import { findColorId, findHexCode, listColorOptions } from './group-colors.ts';
import { PositionGrid } from './position-grid.tsx';

interface BadgePieceRowProps {
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly onPickPart: () => void;
  readonly onChange: (change: Partial<BadgePiece>) => void;
}

export const BadgePieceRow = (props: BadgePieceRowProps) => (
  <li class={styles['row']}>
    <button
      class={styles['part']}
      type="button"
      aria-label={props.isBase ? 'Choose a base' : 'Choose a symbol'}
      onClick={() => props.onPickPart()}
    >
      <Show
        when={writePieceCode(props.badgeKit, props.piece, props.isBase)}
        fallback={<span class={styles['empty']} />}
      >
        {(code) => <GroupBadgeImage code={code()} />}
      </Show>
    </button>
    <Show when={!props.isBase}>
      <PositionGrid position={props.piece.position} onChoose={(position) => props.onChange({ position })} />
    </Show>
    <div class={[cellStyles['cells'], styles['colors']]}>
      <ColorChoice
        options={listColorOptions(props.badgeKit.partColors)}
        chosenCode={findHexCode(props.badgeKit.partColors, props.piece.colorId)}
        onChoose={(hexCode) => props.onChange({ colorId: findColorId(props.badgeKit.partColors, hexCode) })}
      />
    </div>
  </li>
);
