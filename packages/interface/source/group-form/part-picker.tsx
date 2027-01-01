import type { BadgeKit, BadgePiece } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-editor.module.css';
import windowStyles from './group-window.module.css';
import { PartGrid } from './part-grid.tsx';

interface PartPickerProps {
  readonly badgeKit: BadgeKit;
  readonly piece: BadgePiece;
  readonly isBase: boolean;
  readonly previewedPartId: number | undefined;
  readonly onPreview: (partId: number) => void;
  readonly onChoose: (partId: number) => void;
}

export const PartPicker = (props: PartPickerProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['edit']}>
      <b class={styles['symbolTitle']}>{readText('group.edit.badge.pick.symbol')}</b>
      <div class={[windowStyles['slot'], styles['parts']]}>
        <PartGrid
          badgeKit={props.badgeKit}
          piece={props.piece}
          isBase={props.isBase}
          previewedPartId={props.previewedPartId}
          onPreview={props.onPreview}
          onChoose={props.onChoose}
        />
      </div>
    </div>
  );
};
