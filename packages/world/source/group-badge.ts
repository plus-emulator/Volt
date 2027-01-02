export interface GroupColor {
  readonly id: number;
  readonly hexCode: string;
}

export interface BadgePart {
  readonly id: number;
  readonly codeId: number;
  readonly images: readonly string[];
}

export interface BadgePiece {
  readonly partId: number;
  readonly colorId: number;
  readonly position: number;
}

export interface BadgeKit {
  readonly bases: readonly BadgePart[];
  readonly symbols: readonly BadgePart[];
  readonly partColors: readonly GroupColor[];
  readonly firstColors: readonly GroupColor[];
  readonly secondColors: readonly GroupColor[];
}

export const MOST_BADGE_PIECES = 5;
export const SECOND_SYMBOL_SERIES = 100;

const writeTwoDigits = (value: number): string => String(value).padStart(2, '0');

export const writePieceCode = (kit: BadgeKit, { colorId, partId, position }: BadgePiece, isBase: boolean): string => {
  const { codeId = 0 } = (isBase ? kit.bases : kit.symbols).find(({ id }) => id === partId) ?? {};
  if (codeId === 0) return '';
  const symbolLetter = codeId < SECOND_SYMBOL_SERIES ? 's' : 't';
  const partNumber = writeTwoDigits(isBase ? codeId : codeId % SECOND_SYMBOL_SERIES);
  return `${isBase ? 'b' : symbolLetter}${partNumber}${writeTwoDigits(colorId)}${position}`;
};

export const writeBadgeCode = (kit: BadgeKit, pieces: readonly BadgePiece[]): string =>
  pieces.map((piece, index) => writePieceCode(kit, piece, index === 0)).join('');
