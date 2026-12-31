import { type BadgeKit, type BadgePiece, writeBadgeCode } from '@volt/world';
import { Show } from 'solid-js';
import type { TextReader } from '../window-texts.tsx';
import styles from './badge-editor.module.css';
import { BASE_INDEX, findPiece } from './badge-pieces.ts';
import { createPartPicking } from './create-part-picking.ts';
import { BadgePieces } from './badge-piece-list.tsx';
import { BadgeBox } from './group-look-boxes.tsx';
import windowStyles from './group-window.module.css';
import { PushButton } from '../push-button/push-button.tsx';
import { PartPicker } from './part-picker.tsx';

interface BadgeEditorProps {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly savedPieces: readonly BadgePiece[] | undefined;
  readonly word: TextReader;
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

const ResetButton = (props: Pick<BadgeEditorProps, 'word'> & { readonly onReset: () => void }) => (
  <span class={windowStyles['resetBadge']}>
    <PushButton onPress={() => props.onReset()}>{props.word('group.edit.reset.badge')}</PushButton>
  </span>
);

export const BadgeEditor = (props: BadgeEditorProps) => {
  const { close, change, pick, pickedIndex, pieces, preview, previewedPartId, shownPieces } = createPartPicking(props);
  return (
    <>
      <b class={styles['badgeTitle']}>{props.word('group.edit.badge.badge')}</b>
      <span class={styles['preview']}>
        <BadgeBox code={writeBadgeCode(props.badgeKit, shownPieces())} />
      </span>
      <Show
        when={pickedIndex() !== undefined}
        fallback={
          <BadgePieces badgeKit={props.badgeKit} pieces={pieces()} word={props.word} onPick={pick} onChange={change} />
        }
      >
        <PartPicker
          badgeKit={props.badgeKit}
          piece={findPiece(pieces(), pickedIndex() ?? BASE_INDEX)}
          isBase={pickedIndex() === BASE_INDEX}
          word={props.word}
          previewedPartId={previewedPartId()}
          onPreview={preview}
          onChoose={(partId) => {
            change(pickedIndex() ?? BASE_INDEX, { partId });
            close();
          }}
        />
      </Show>
      <Show when={props.savedPieces}>
        {(savedPieces) => (
          <ResetButton
            word={props.word}
            onReset={() => {
              close();
              props.onChange(savedPieces());
            }}
          />
        )}
      </Show>
    </>
  );
};
