import { readQuotedLine, splitLines } from './write-quote.ts';

export interface TextPiece {
  readonly mark: string;
  readonly words: string;
}

interface TextBlock {
  readonly isQuote: boolean;
  readonly pieces: TextPiece[];
}

const MARKED_WORDS = /\\?(?:\*[^*]+\*|_[^_]+_|@\S+)/;
const NEW_LINE: TextPiece = { mark: '', words: '\n' };

export const splitPieces = (text: string): readonly TextPiece[] => {
  const pieces: TextPiece[] = [];
  let rest = text;
  for (let found = MARKED_WORDS.exec(rest); found; found = MARKED_WORDS.exec(rest)) {
    const { 0: words, index } = found;
    const before = rest.slice(0, index);
    const mark = words.charAt(0);
    const isMention = mark === '@' && (before === '' || before.endsWith(' '));
    if (mark === '\\' || (mark === '@' && !isMention)) {
      const shownSign = mark === '@' ? mark : '';
      pieces.push({ mark: '', words: `${before}${shownSign}${words.charAt(1)}` });
      rest = rest.slice(index + 2);
    } else {
      pieces.push({ mark: '', words: before }, { mark, words });
      rest = rest.slice(index + words.length);
    }
  }
  pieces.push({ mark: '', words: rest });
  return pieces.filter(({ words }) => words !== '');
};

export const splitBlocks = (text: string): readonly TextBlock[] => {
  let block: TextBlock = { isQuote: false, pieces: [] };
  const blocks = [block];
  for (const line of splitLines(text)) {
    const quoted = readQuotedLine(line);
    const isQuote = quoted !== undefined;
    if (block.isQuote !== isQuote) {
      block = { isQuote, pieces: [] };
      blocks.push(block);
    } else if (block.pieces.length > 0) block.pieces.push(NEW_LINE);
    block.pieces.push(...splitPieces(quoted ?? line));
  }
  return blocks;
};
