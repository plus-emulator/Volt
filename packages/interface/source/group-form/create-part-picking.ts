import type { BadgeKit, BadgePiece } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { fillPieces } from './badge-pieces.ts';

interface PickedBadge {
  readonly badgeKit: BadgeKit;
  readonly pieces: readonly BadgePiece[];
  readonly onChange: (pieces: readonly BadgePiece[]) => void;
}

export const createPartPicking = (badge: PickedBadge) => {
  const [pickedIndex, pick] = createSignal<number | undefined>();
  const [previewedPartId, preview] = createSignal<number | undefined>();
  const pieces = createMemo(() => fillPieces(badge.badgeKit, badge.pieces));
  const replacePiece = (changedIndex: number, part: Partial<BadgePiece>): readonly BadgePiece[] =>
    pieces().map((piece, index) => (index === changedIndex ? { ...piece, ...part } : piece));
  return {
    pickedIndex,
    pick,
    pieces,
    preview,
    previewedPartId,
    shownPieces: (): readonly BadgePiece[] => {
      const index = pickedIndex();
      const partId = previewedPartId();
      return index === undefined || partId === undefined ? pieces() : replacePiece(index, { partId });
    },
    change: (changedIndex: number, part: Partial<BadgePiece>): void => badge.onChange(replacePiece(changedIndex, part)),
    close: (): void => {
      preview(undefined);
      pick(undefined);
    },
  };
};
