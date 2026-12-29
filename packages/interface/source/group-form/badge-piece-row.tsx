import { type BadgeKit, type BadgePiece, writePieceCode } from '@volt/world';
import { Show } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './badge-piece-row.module.css';
import { findColorId, findHexCode, listColorOptions } from './group-colors.ts';
import { PositionGrid } from './position-grid.tsx';

interface BadgePieceRowProps {
  readonly title: string;
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
  readonly onPickPart: () => void;
  readonly onChange: (change: Partial<BadgePiece>) => void;
}

export const BadgePieceRow = (props: BadgePieceRowProps) => (
  <li class={styles['row']}>
    <span class={styles['part']}>
      <IconCell title={props.title} label={props.title} isSelected={false} onSelect={props.onPickPart}>
        <Show
          when={writePieceCode(props.badgeKit, props.piece, props.isBase)}
          fallback={<span class={styles['empty']}>+</span>}
        >
          {(code) => <GroupBadgeImage code={code()} loadBadgeImage={props.loadBadgeImage} />}
        </Show>
      </IconCell>
    </span>
    <Show when={!props.isBase} fallback={<b class={styles['base']}>Base</b>}>
      <PositionGrid position={props.piece.position} onChoose={(position) => props.onChange({ position })} />
    </Show>
    <ColorChoice
      options={listColorOptions(props.badgeKit.partColors)}
      chosenCode={findHexCode(props.badgeKit.partColors, props.piece.colorId)}
      onChoose={(hexCode) => props.onChange({ colorId: findColorId(props.badgeKit.partColors, hexCode) })}
    />
  </li>
);
