export interface PageBlock {
  readonly kind: string;
  readonly markup: string;
}

const LOOSE_TEXT = 'text';
const BLOCK_KINDS = [
  ['h1', 'chapter'],
  ['h2', 'section'],
  ['h3', 'subject'],
  ['p.bullet-item', 'bullet'],
  ['p', LOOSE_TEXT],
  ['span.padding-top', 'gapAbove'],
  ['span.padding-bottom', 'gapBelow'],
] as const;

const findKind = (element: Element): string | undefined =>
  BLOCK_KINDS.find(([selector]) => element.matches(selector))?.[1];

export const readPageBlocks = (markup: string): readonly PageBlock[] => {
  const { body } = new DOMParser().parseFromString(markup, 'text/html');
  const serializer = new XMLSerializer();
  const blocks: PageBlock[] = [];
  let looseText = '';
  const endLooseText = (): void => {
    if (looseText.trim() !== '') blocks.push({ kind: LOOSE_TEXT, markup: looseText });
    looseText = '';
  };
  for (const node of body.childNodes) {
    const kind = node instanceof Element ? findKind(node) : undefined;
    const nodeMarkup = serializer.serializeToString(node);
    if (kind) {
      endLooseText();
      blocks.push({ kind, markup: nodeMarkup });
    } else {
      looseText += nodeMarkup;
    }
  }
  endLooseText();
  return blocks;
};
