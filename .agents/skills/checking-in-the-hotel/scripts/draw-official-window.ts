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

const applyState = (client: OfficialClient, root: OfficialElement, state: WindowState): void => {
  const captions = new Map(Object.entries(state.captions));
  for (const { element } of placeElements(client, root)) {
    const caption = captions.get(element.name);
    if (caption !== undefined) element.caption = caption;
    if (state.hidden.includes(element.name)) client.show(element, false);
    if (state.shown.includes(element.name)) client.show(element, true);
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
  const part = state.part === null ? root : elements.find(({ element }) => element.name === state.part)?.element;
  if (!part) throw new Error(`The layout has no element ${state.part}`);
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
