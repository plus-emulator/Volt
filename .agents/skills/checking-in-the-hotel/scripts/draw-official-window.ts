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
  readonly setPicture: (element: OfficialElement, picture: string) => Promise<void>;
  readonly setColour: (element: OfficialElement, colour: string) => void;
  readonly setWidget: (element: OfficialElement, values: WidgetValues) => void;
  readonly setBox: (element: OfficialElement, box: BoxSides) => void;
  readonly setSpacing: (list: OfficialElement, spacing: number) => void;
  readonly select: (element: OfficialElement) => void;
  readonly disable: (element: OfficialElement) => void;
  readonly copy: (element: OfficialElement) => OfficialElement;
  readonly buildLayout: (layout: string) => Promise<OfficialElement>;
  readonly addRows: (list: OfficialElement, rows: readonly OfficialElement[]) => void;
}

type BoxSides = readonly [x: number | null, y: number | null, width: number | null, height: number | null];

type WidgetValues = Readonly<Record<string, string | number | boolean | readonly string[]>>;

interface RowList {
  readonly list: string;
  readonly items: readonly RowState[];
}

interface ElementState {
  readonly captions?: Readonly<Record<string, string>>;
  readonly hidden?: readonly string[];
  readonly shown?: readonly string[];
  readonly only?: readonly string[];
  readonly selected?: readonly string[];
  readonly disabled?: readonly string[];
  readonly pictures?: Readonly<Record<string, string>>;
  readonly colours?: Readonly<Record<string, string>>;
  readonly widgets?: Readonly<Record<string, WidgetValues>>;
  readonly boxes?: Readonly<Record<string, BoxSides>>;
  readonly spacings?: Readonly<Record<string, number>>;
  readonly rows?: readonly RowList[];
}

interface RowState extends ElementState {
  readonly layout?: string;
  readonly template?: string;
  readonly isSelected?: boolean;
}

interface WindowState {
  readonly size: readonly [width: number | null, height: number | null];
  readonly state: ElementState;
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

const fillEmptyPictures = (client: OfficialClient, root: OfficialElement): readonly PlacedElement[] =>
  placeElements(client, root).filter(({ element }) => client.isEmptyPicture(element) && !client.fillPicture(element));

const showOnly = (client: OfficialClient, elements: readonly PlacedElement[], names: readonly string[]): void => {
  const chosen = new Set(names.flatMap((name) => findByName(elements, name).map(({ element }) => element)));
  for (const { element } of elements) {
    const children = client.listChildren(element);
    if (!children.some((child) => chosen.has(child))) continue;
    for (const child of children) client.show(child, chosen.has(child));
  }
};

const fillRows = async (
  client: OfficialClient,
  elements: readonly PlacedElement[],
  { list, items }: RowList,
): Promise<void> => {
  const rows = await Promise.all(
    items.map(async (item) => {
      const row = item.layout
        ? await client.buildLayout(item.layout)
        : client.copy(findByName(elements, item.template ?? list)[0].element);
      fillEmptyPictures(client, row);
      await applyState(client, row, item);
      return row;
    }),
  );
  client.addRows(findByName(elements, list)[0].element, rows);
  for (const [index, { isSelected }] of items.entries()) if (isSelected) client.select(rows[index]);
};

const applyState = async (client: OfficialClient, root: OfficialElement, state: ElementState): Promise<void> => {
  const elements = placeElements(client, root);
  const change = <Value>(
    values: Readonly<Record<string, Value>> = {},
    apply: (element: OfficialElement, value: Value) => unknown,
  ) =>
    Promise.all(
      Object.entries(values).flatMap(([name, value]) =>
        findByName(elements, name).map(({ element }) => apply(element, value)),
      ),
    );
  const changeEach = (names: readonly string[] = [], apply: (element: OfficialElement) => void) => {
    for (const name of names) for (const { element } of findByName(elements, name)) apply(element);
  };
  showOnly(client, elements, state.only ?? []);
  changeEach(state.hidden, (element) => client.show(element, false));
  changeEach(state.shown, (element) => client.show(element, true));
  changeEach(state.selected, client.select);
  changeEach(state.disabled, client.disable);
  await change(state.captions, (element, caption) => {
    element.caption = caption;
  });
  await change(state.widgets, client.setWidget);
  await change(state.pictures, client.setPicture);
  await change(state.colours, client.setColour);
  await change(state.boxes, client.setBox);
  await change(state.spacings, client.setSpacing);
  await Promise.all((state.rows ?? []).map((rows) => fillRows(client, elements, rows)));
};

const cutPicture = (canvas: HTMLCanvasElement, { x, y, width, height }: Box): string => {
  const picture = document.createElement('canvas');
  picture.width = width;
  picture.height = height;
  picture.getContext('2d')?.drawImage(canvas, -x, -y);
  return picture.toDataURL('image/png');
};

export const drawOfficialWindow = async (client: OfficialClient, { size, state, part: partName }: WindowState) => {
  const root = await client.openWindow();
  fillEmptyPictures(client, root);
  client.resize(root, size);
  await applyState(client, root, state);
  const canvas = client.render();
  const elements = placeElements(client, root);
  const part = partName === null ? root : findByName(elements, partName)[0].element;
  const origin = client.measure(part);
  return {
    picture: cutPicture(canvas, origin),
    width: origin.width,
    height: origin.height,
    missingPictures: elements
      .filter(({ element, isVisible }) => isVisible && client.isEmptyPicture(element))
      .map(({ place }) => place),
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
