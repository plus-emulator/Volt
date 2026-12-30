interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface OfficialElement {
  caption: string;
  readonly name: string;
  readonly style: number;
  readonly textWidth?: number;
  readonly textHeight?: number;
}

interface OfficialClient {
  readonly openWindow: () => Promise<OfficialElement>;
  readonly render: () => HTMLCanvasElement;
  readonly resize: (root: OfficialElement, size: readonly [width: number | null, height: number | null]) => void;
  readonly listChildren: (element: OfficialElement) => readonly OfficialElement[];
  readonly nameKind: (element: OfficialElement) => string;
  readonly measure: (element: OfficialElement) => Box;
  readonly translate: (text: string) => string;
  readonly isShown: (element: OfficialElement) => boolean;
  readonly show: (element: OfficialElement, isShown: boolean) => void;
  readonly isEmptyPicture: (element: OfficialElement) => boolean;
  readonly fillPicture: (element: OfficialElement) => boolean;
}

interface WindowState {
  readonly size: readonly [width: number | null, height: number | null];
  readonly captions: Readonly<Record<string, string>>;
  readonly hidden: readonly string[];
  readonly shown: readonly string[];
  readonly only: readonly string[];
  readonly part: string | null;
}

interface PlacedElement {
  readonly element: OfficialElement;
  readonly place: string;
  readonly isVisible: boolean;
}

const OUTSIDE = { place: '', isVisible: true };

const placeElements = (
  client: OfficialClient,
  element: OfficialElement,
  parent = OUTSIDE,
): readonly PlacedElement[] => {
  const isVisible = parent.isVisible && client.isShown(element);
  const place = `${parent.place}/${element.name || client.nameKind(element)}`;
  const children = client.listChildren(element);
  return [
    { element, place, isVisible },
    ...children.flatMap((child) => placeElements(client, child, { place, isVisible })),
  ];
};

const findByName = (elements: readonly PlacedElement[], name: string): readonly PlacedElement[] => {
  const found = elements.filter(({ place }) => place.endsWith(`/${name}`));
  if (found.length === 0) throw new Error(`The layout has no element ${name}`);
  return found;
};

const showOnly = (client: OfficialClient, elements: readonly PlacedElement[], names: readonly string[]): void => {
  const chosen = new Set(names.flatMap((name) => findByName(elements, name).map(({ element }) => element)));
  for (const { element } of elements) {
    const children = client.listChildren(element);
    if (!children.some((child) => chosen.has(child))) continue;
    for (const child of children) client.show(child, chosen.has(child));
  }
};

const applyState = (client: OfficialClient, root: OfficialElement, state: WindowState): void => {
  const elements = placeElements(client, root);
  showOnly(client, elements, state.only);
  for (const name of state.hidden) for (const { element } of findByName(elements, name)) client.show(element, false);
  for (const name of state.shown) for (const { element } of findByName(elements, name)) client.show(element, true);
  for (const [name, caption] of Object.entries(state.captions)) {
    for (const { element } of findByName(elements, name)) element.caption = caption;
  }
  client.resize(root, state.size);
};

const cutPicture = (canvas: HTMLCanvasElement, { x, y, width, height }: Box): string => {
  const picture = document.createElement('canvas');
  picture.width = width;
  picture.height = height;
  picture.getContext('2d')?.drawImage(canvas, -x, -y);
  return picture.toDataURL('image/png');
};

export const drawOfficialWindow = async (client: OfficialClient, state: WindowState) => {
  const root = await client.openWindow();
  const emptyPictures = placeElements(client, root).filter(
    ({ element }) => client.isEmptyPicture(element) && !client.fillPicture(element),
  );
  applyState(client, root, state);
  const canvas = client.render();
  const elements = placeElements(client, root);
  const part = state.part === null ? root : findByName(elements, state.part)[0].element;
  const origin = client.measure(part);
  return {
    picture: cutPicture(canvas, origin),
    width: origin.width,
    height: origin.height,
    missingPictures: emptyPictures.filter(({ isVisible }) => isVisible).map(({ place }) => place),
    elements: placeElements(client, part).map(({ element, place, isVisible }) => {
      const box = client.measure(element);
      return {
        ...box,
        x: box.x - origin.x,
        y: box.y - origin.y,
        place,
        isVisible,
        name: element.name,
        kind: client.nameKind(element),
        style: element.style,
        caption: client.translate(element.caption),
        textSize: element.textWidth === undefined ? null : [element.textWidth, element.textHeight],
      };
    }),
  };
};
