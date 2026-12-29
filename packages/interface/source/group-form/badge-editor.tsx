import type { BadgeKit, BadgePiece } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './badge-editor.module.css';
import { BadgePieceRow } from './badge-piece-row.tsx';
import { EMPTY_PIECE, fillPieces } from './badge-pieces.ts';
import { PartGrid } from './part-grid.tsx';

interface BadgeEditorProps {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

const BASE_INDEX = 0;
const PIECE_TITLES = ['Base', 'First symbol', 'Second symbol', 'Third symbol', 'Fourth symbol'];

export const BadgeEditor = (props: BadgeEditorProps) => {
  const [pickedPiece, setPickedPiece] = createSignal<{ readonly index: number } | undefined>();
  const pieces = createMemo(() => fillPieces(props.pieces));
  const findPiece = (index: number): BadgePiece => pieces()[index] ?? EMPTY_PIECE;
  const change = (changedIndex: number, part: Partial<BadgePiece>): void =>
    props.onChange(pieces().map((piece, index) => (index === changedIndex ? { ...piece, ...part } : piece)));
  const pickPart = (index: number, partId: number): void => {
    change(index, { partId });
    setPickedPiece(undefined);
  };
  return (
    <Show
      when={pickedPiece()}
      fallback={
        <ul class={styles['pieces']}>
          <For each={PIECE_TITLES}>
            {(title, index) => (
              <BadgePieceRow
                title={title}
                badgeKit={props.badgeKit}
                piece={findPiece(index())}
                isBase={index() === BASE_INDEX}
                loadBadgeImage={props.loadBadgeImage}
                onPickPart={() => setPickedPiece({ index: index() })}
                onChange={(part) => change(index(), part)}
              />
            )}
          </For>
        </ul>
      }
    >
      {(picked) => (
        <>
          <div class={styles['heading']}>
            <b>{picked().index === BASE_INDEX ? 'Pick a base' : 'Pick a symbol'}</b>
            <PushButton onPress={() => setPickedPiece(undefined)}>Cancel</PushButton>
          </div>
          <PartGrid
            badgeKit={props.badgeKit}
            piece={findPiece(picked().index)}
            isBase={picked().index === BASE_INDEX}
            loadBadgeImage={props.loadBadgeImage}
            onChoose={(partId) => pickPart(picked().index, partId)}
          />
        </>
      )}
    </Show>
  );
};
