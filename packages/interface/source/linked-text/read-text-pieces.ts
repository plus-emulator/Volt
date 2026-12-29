const LINE_BREAK = /\r\n?|<br\s*\/?>|<\/li>/gi;

export interface TextPiece {
  readonly text: string;
  readonly link: string | undefined;
}

export const readTextPieces = (markup: string): readonly TextPiece[] => {
  const page = new DOMParser().parseFromString(markup.trim().replaceAll(LINE_BREAK, '\n'), 'text/html');
  const walker = page.createTreeWalker(page.body, NodeFilter.SHOW_TEXT);
  const pieces: TextPiece[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const link = node.parentElement?.closest('a')?.getAttribute('href') ?? undefined;
    pieces.push({ text: node.textContent ?? '', link });
  }
  return pieces;
};
