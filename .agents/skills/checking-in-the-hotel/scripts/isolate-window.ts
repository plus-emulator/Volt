interface PlacedBox {
  readonly label: string;
  readonly text: string | null;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const STYLE = `
  [data-comparison-hidden], [data-comparison-hidden] * { visibility: hidden !important; }
  [data-comparison-clear] { background: #fff !important; }
  * { animation-play-state: paused !important; caret-color: transparent !important; position-visibility: always !important; }
`;

const hideSurroundings = (target: Element): void => {
  const style = document.createElement('style');
  style.id = 'official-comparison';
  style.textContent = STYLE;
  document.head.append(style);
  let element = target;
  while (element.parentElement && element !== document.body) {
    for (const sibling of element.parentElement.children) {
      sibling.toggleAttribute('data-comparison-hidden', sibling !== element);
    }
    element = element.parentElement;
    element.toggleAttribute('data-comparison-clear', true);
  }
};

const isDrawn = (element: Element): boolean => {
  const { width, height } = element.getBoundingClientRect();
  return width > 0 && height > 0 && element.checkVisibility({ visibilityProperty: true });
};

const listBoxes = (target: Element): readonly PlacedBox[] => {
  const origin = target.getBoundingClientRect();
  const place = ({ x, y, width, height }: DOMRect) => ({ x: x - origin.x, y: y - origin.y, width, height });
  return [target, ...target.querySelectorAll('*')].filter(isDrawn).flatMap((element) => {
    const label = [element.localName, ...element.classList].join('.');
    const words = [...element.childNodes].filter((node) => node.nodeName === '#text' && node.textContent?.trim());
    return [
      { label, text: null, ...place(element.getBoundingClientRect()) },
      ...words.map((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return { label, text: node.textContent?.trim() ?? '', ...place(range.getBoundingClientRect()) };
      }),
    ];
  });
};

export const isolateWindow = (selector: string): object | null => {
  const target = document.querySelector(selector);
  if (!target) return null;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  hideSurroundings(target);
  const { x, y, width, height } = target.getBoundingClientRect();
  return { x, y, width, height, boxes: listBoxes(target) };
};

export const releaseWindow = (): void => {
  document.querySelector('#official-comparison')?.remove();
  for (const name of ['data-comparison-hidden', 'data-comparison-clear']) {
    for (const element of document.querySelectorAll(`[${name}]`)) element.removeAttribute(name);
  }
};
