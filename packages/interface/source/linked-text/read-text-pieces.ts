const LINE_BREAK = /\r\n?|<br\b[^>]*>|<\/li>/gi;
const DOUBLED_BRACKET = /<(?=<\/?[a-z])/gi;

export interface TextPiece {
  readonly text: string;
  readonly link: string | undefined;
  readonly isBold: boolean;
  readonly isItalic: boolean;
  readonly isLarge: boolean;
  readonly color: string | undefined;
}

const COLOR = /^#[\da-f]{6}$/i;
const FIRST_LARGE_SIZE = 14;

const readFont = (element: Element | null): Pick<TextPiece, 'color' | 'isLarge'> => {
  const color = element?.closest('font[color]')?.getAttribute('color') ?? '';
  return {
    color: COLOR.test(color) ? color : undefined,
    isLarge: Number(element?.closest('font[size]')?.getAttribute('size')) >= FIRST_LARGE_SIZE,
  };
};

const describePiece = (text: string, element: Element | null): TextPiece => ({
  text,
  link: element?.closest('a')?.getAttribute('href') ?? undefined,
  isBold: Boolean(element?.closest('b, strong')),
  isItalic: Boolean(element?.closest('i, em')),
  ...readFont(element),
});

export const readTextPieces = (markup: string): readonly TextPiece[] => {
  const page = new DOMParser().parseFromString(
    markup.trim().replaceAll(DOUBLED_BRACKET, '').replaceAll(LINE_BREAK, '\n'),
    'text/html',
  );
  for (const element of page.querySelectorAll('script, style')) element.remove();
  const walker = page.createTreeWalker(page.body, NodeFilter.SHOW_TEXT);
  const pieces: TextPiece[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    pieces.push(describePiece(node.textContent ?? '', node.parentElement));
  }
  return pieces;
};
