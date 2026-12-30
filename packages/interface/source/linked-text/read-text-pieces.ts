const LINE_BREAK = /\r\n?|<br\s*\/?>|<\/li>/gi;
const DOUBLED_BRACKET = /<(?=<\/?[a-z])/gi;

export interface TextPiece {
  readonly text: string;
  readonly link: string | undefined;
  readonly isBold: boolean;
}

export const readTextPieces = (markup: string): readonly TextPiece[] => {
  const page = new DOMParser().parseFromString(
    markup.trim().replaceAll(DOUBLED_BRACKET, '').replaceAll(LINE_BREAK, '\n'),
    'text/html',
  );
  for (const element of page.querySelectorAll('script, style')) element.remove();
  const walker = page.createTreeWalker(page.body, NodeFilter.SHOW_TEXT);
  const pieces: TextPiece[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const link = node.parentElement?.closest('a')?.getAttribute('href') ?? undefined;
    const isBold = Boolean(node.parentElement?.closest('b, strong'));
    pieces.push({ text: node.textContent ?? '', link, isBold });
  }
  return pieces;
};
