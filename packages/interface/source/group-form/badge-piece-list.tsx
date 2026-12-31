import type { BadgeKit, BadgePiece } from '@volt/world';
import { For } from 'solid-js';
import type { TextReader } from '../window-texts.tsx';
import styles from './badge-editor.module.css';
import { BadgePieceRow } from './badge-piece-row.tsx';
import { BASE_INDEX, findPiece } from './badge-pieces.ts';

interface BadgePiecesProps {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly word: TextReader;
  readonly onPick: (index: number) => void;
  readonly onChange: (index: number, part: Partial<BadgePiece>) => void;
}

const SYMBOL_INDEXES = [4, 3, 2, 1];

export const BadgePieces = (props: BadgePiecesProps) => {
  const row = (index: number) => (
    <BadgePieceRow
      badgeKit={props.badgeKit}
      piece={findPiece(props.pieces, index)}
      isBase={index === BASE_INDEX}
      onPickPart={() => props.onPick(index)}
      onChange={(part) => props.onChange(index, part)}
    />
  );
  return (
    <div class={styles['edit']}>
      <b class={styles['symbolTitle']}>{props.word('group.edit.badge.symbol')}</b>
      <b class={styles['positionTitle']}>{props.word('group.edit.badge.position')}</b>
      <b class={styles['colorTitle']}>{props.word('group.edit.badge.colors')}</b>
      <ul class={styles['rows']}>
        <For each={SYMBOL_INDEXES}>{(index) => row(index)}</For>
        <li class={styles['baseTitle']}>{props.word('group.edit.badge.base')}</li>
        {row(BASE_INDEX)}
      </ul>
    </div>
  );
};
