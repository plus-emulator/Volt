import { type BadgeKit, type BadgePiece, MOST_BADGE_PIECES } from '@volt/world';
import { findColor } from './group-colors.ts';

export const NO_PART_ID = 0;
const EMPTY_PIECE: BadgePiece = { partId: NO_PART_ID, colorId: 0, position: 0 };

export const BASE_INDEX = 0;

export const findPiece = (pieces: readonly BadgePiece[], index: number): BadgePiece => pieces[index] ?? EMPTY_PIECE;

export const fillPieces = ({ partColors }: BadgeKit, pieces: readonly BadgePiece[]): readonly BadgePiece[] =>
  Array.from({ length: MOST_BADGE_PIECES }, (_empty, index) => {
    const piece = findPiece(pieces, index);
    return { ...piece, colorId: findColor(partColors, piece.colorId)?.id ?? piece.colorId };
  });
