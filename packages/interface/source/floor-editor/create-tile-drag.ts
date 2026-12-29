import { spanTiles, type Tile, type TileArea } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

type MapPointerEvent = PointerEvent & { readonly currentTarget: HTMLCanvasElement };

interface TileDrag {
  readonly markedArea: Accessor<TileArea | undefined>;
  readonly start: (event: MapPointerEvent) => void;
  readonly extend: (event: MapPointerEvent) => void;
  readonly finish: (event: MapPointerEvent) => void;
  readonly cancel: () => void;
}

const locateTile = ({ clientX, clientY, currentTarget }: MapPointerEvent, tilesPerSide: number): Tile => {
  const { height, left, top, width } = currentTarget.getBoundingClientRect();
  const fit = (share: number): number => Math.min(tilesPerSide - 1, Math.max(0, Math.floor(share * tilesPerSide)));
  return { x: fit((clientX - left) / width), y: fit((clientY - top) / height) };
};

const AREA_FIELDS: readonly (keyof TileArea)[] = ['x', 'y', 'width', 'length'];

const isSameArea = (first: TileArea | undefined, second: TileArea | undefined): boolean =>
  AREA_FIELDS.every((field) => first?.[field] === second?.[field]);

export const createTileDrag = (tilesPerSide: Accessor<number>, onFinish: (area: TileArea) => void): TileDrag => {
  let firstTile: Tile | undefined;
  const [markedArea, setMarkedArea] = createSignal<TileArea | undefined>(undefined, { equals: isSameArea });
  const measureArea = (event: MapPointerEvent): TileArea | undefined =>
    firstTile && spanTiles(firstTile, locateTile(event, tilesPerSide()));
  const extend = (event: MapPointerEvent): void => {
    setMarkedArea(measureArea(event));
  };
  const cancel = (): void => {
    firstTile = undefined;
    setMarkedArea(undefined);
  };
  return {
    markedArea,
    start: (event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      firstTile = locateTile(event, tilesPerSide());
      extend(event);
    },
    extend,
    finish: (event) => {
      const area = measureArea(event);
      cancel();
      if (area) onFinish(area);
    },
    cancel,
  };
};
