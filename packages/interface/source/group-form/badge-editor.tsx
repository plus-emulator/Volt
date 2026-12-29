import { type BadgeKit, type BadgePiece, writePieceCode } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './badge-editor.module.css';
import { EMPTY_PIECE, fillPieces } from './badge-pieces.ts';
import { findColorId, findHexCode, listColorOptions } from './group-colors.ts';
import { PartGrid } from './part-grid.tsx';
import { PositionGrid } from './position-grid.tsx';

interface BadgeEditorProps {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

const PIECE_TITLES = ['Base', 'First symbol', 'Second symbol', 'Third symbol', 'Fourth symbol'];

export const BadgeEditor = (props: BadgeEditorProps) => {
  const [chosenIndex, setChosenIndex] = createSignal(0);
  const pieces = createMemo(() => fillPieces(props.pieces));
  const piece = () => pieces()[chosenIndex()] ?? EMPTY_PIECE;
  const isBase = () => chosenIndex() === 0;
  const change = (part: Partial<BadgePiece>): void =>
    props.onChange(pieces().map((entry, index) => (index === chosenIndex() ? { ...entry, ...part } : entry)));
  return (
    <>
      <div class={styles['pieces']}>
        <For each={PIECE_TITLES}>
          {(title, index) => (
            <IconCell
              title={title}
              label={title}
              isSelected={chosenIndex() === index()}
              onSelect={() => setChosenIndex(index())}
            >
              <Show when={writePieceCode(props.badgeKit, pieces()[index()] ?? EMPTY_PIECE, index() === 0)} fallback="+">
                {(code) => <GroupBadgeImage code={code()} loadBadgeImage={props.loadBadgeImage} />}
              </Show>
            </IconCell>
          )}
        </For>
      </div>
      <PartGrid
        badgeKit={props.badgeKit}
        piece={piece()}
        isBase={isBase()}
        loadBadgeImage={props.loadBadgeImage}
        onChoose={(partId) => change({ partId })}
      />
      <div class={styles['placement']}>
        <Show when={!isBase()}>
          <PositionGrid position={piece().position} onChoose={(position) => change({ position })} />
        </Show>
        <ColorChoice
          options={listColorOptions(props.badgeKit.partColors)}
          chosenCode={findHexCode(props.badgeKit.partColors, piece().colorId)}
          onChoose={(hexCode) => change({ colorId: findColorId(props.badgeKit.partColors, hexCode) })}
        />
      </div>
    </>
  );
};
