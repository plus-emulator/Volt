import { type BadgeKit, type BadgePiece, writeBadgeCode } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { GroupWord } from '../group-words/group-words.ts';
import styles from './badge-editor.module.css';
import { BadgePieceRow } from './badge-piece-row.tsx';
import { EMPTY_PIECE, fillPieces } from './badge-pieces.ts';
import { BadgeBox } from './group-look-boxes.tsx';
import windowStyles from './group-window.module.css';
import { PartGrid } from './part-grid.tsx';

interface BadgeEditorProps {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly word: GroupWord;
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

const BASE_INDEX = 0;
const SYMBOL_INDEXES = [4, 3, 2, 1];

interface PartPickerProps {
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly word: GroupWord;
  readonly onChoose: (partId: number) => void;
}

const PartPicker = (props: PartPickerProps) => (
  <div class={styles['edit']}>
    <b class={styles['symbolTitle']}>{props.word('group.edit.badge.pick.symbol', 'Pick a symbol')}</b>
    <div class={[windowStyles['slot'], styles['parts']]}>
      <PartGrid badgeKit={props.badgeKit} piece={props.piece} isBase={props.isBase} onChoose={props.onChoose} />
    </div>
  </div>
);

export const BadgeEditor = (props: BadgeEditorProps) => {
  const [pickedIndex, setPickedIndex] = createSignal<number | undefined>();
  const pieces = createMemo(() => fillPieces(props.pieces));
  const findPiece = (index: number): BadgePiece => pieces()[index] ?? EMPTY_PIECE;
  const change = (changedIndex: number, part: Partial<BadgePiece>): void =>
    props.onChange(pieces().map((piece, index) => (index === changedIndex ? { ...piece, ...part } : piece)));
  const row = (index: number) => (
    <BadgePieceRow
      badgeKit={props.badgeKit}
      piece={findPiece(index)}
      isBase={index === BASE_INDEX}
      onPickPart={() => setPickedIndex(index)}
      onChange={(part) => change(index, part)}
    />
  );
  return (
    <>
      <b class={styles['badgeTitle']}>{props.word('group.edit.badge.badge', 'Group Badge')}</b>
      <span class={styles['preview']}>
        <BadgeBox code={writeBadgeCode(props.badgeKit, pieces())} />
      </span>
      <Show
        when={pickedIndex() !== undefined}
        fallback={
          <div class={styles['edit']}>
            <b class={styles['symbolTitle']}>{props.word('group.edit.badge.symbol', 'Symbol')}</b>
            <b class={styles['positionTitle']}>{props.word('group.edit.badge.position', 'Position')}</b>
            <b class={styles['colorTitle']}>{props.word('group.edit.badge.colors', 'Colors')}</b>
            <ul class={styles['rows']}>
              <For each={SYMBOL_INDEXES}>{(index) => row(index)}</For>
              <li class={styles['baseTitle']}>{props.word('group.edit.badge.base', 'Base')}</li>
              {row(BASE_INDEX)}
            </ul>
          </div>
        }
      >
        <PartPicker
          badgeKit={props.badgeKit}
          piece={findPiece(pickedIndex() ?? BASE_INDEX)}
          isBase={pickedIndex() === BASE_INDEX}
          word={props.word}
          onChoose={(partId) => {
            change(pickedIndex() ?? BASE_INDEX, { partId });
            setPickedIndex(undefined);
          }}
        />
      </Show>
    </>
  );
};
