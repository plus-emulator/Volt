import { type BadgePiece, MOST_BADGE_PIECES } from '@volt/world';

export const NO_PART_ID = 0;
const EMPTY_PIECE: BadgePiece = { partId: NO_PART_ID, colorId: 1, position: 4 };

export const BASE_INDEX = 0;

export const findPiece = (pieces: readonly BadgePiece[], index: number): BadgePiece => pieces[index] ?? EMPTY_PIECE;

export const fillPieces = (pieces: readonly BadgePiece[]): readonly BadgePiece[] =>
  Array.from({ length: MOST_BADGE_PIECES }, (_empty, index) => {
    const piece = pieces[index];
    return piece && piece.partId !== NO_PART_ID ? piece : EMPTY_PIECE;
  });
