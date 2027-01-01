import { type BadgeKit, type BadgePiece, writeBadgeCode } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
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
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

const ResetButton = (props: { readonly onReset: () => void }) => {
  const readText = useWindowTexts();
  return (
    <span class={windowStyles['resetBadge']}>
      <PushButton onPress={() => props.onReset()}>{readText('group.edit.reset.badge')}</PushButton>
    </span>
  );
};

export const BadgeEditor = (props: BadgeEditorProps) => {
  const readText = useWindowTexts();
  const { close, change, pick, pickedIndex, pieces, preview, previewedPartId, shownPieces } = createPartPicking(props);
  return (
    <>
      <b class={styles['badgeTitle']}>{readText('group.edit.badge.badge')}</b>
      <span class={styles['preview']}>
        <BadgeBox code={writeBadgeCode(props.badgeKit, shownPieces())} />
      </span>
      <Show
        when={pickedIndex() !== undefined}
        fallback={<BadgePieces badgeKit={props.badgeKit} pieces={pieces()} onPick={pick} onChange={change} />}
      >
        <PartPicker
          badgeKit={props.badgeKit}
          piece={findPiece(pieces(), pickedIndex() ?? BASE_INDEX)}
          isBase={pickedIndex() === BASE_INDEX}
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
