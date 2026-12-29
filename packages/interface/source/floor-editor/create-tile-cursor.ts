import { spanTiles, type Tile, type TileArea } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface TileCursorOptions {
  readonly firstTile: Accessor<Tile>;
  readonly tilesPerSide: Accessor<number>;
  readonly onPaint: (area: TileArea) => void;
}

interface TileCursor {
  readonly area: Accessor<TileArea>;
  readonly tile: Accessor<Tile>;
  readonly place: (tileNumber: number) => void;
  readonly takeKey: (event: KeyboardEvent) => void;
}

interface TileSpan {
  readonly start: Tile;
  readonly end: Tile;
}

const STEPS: Readonly<Record<string, Tile>> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};
const PAINT_KEYS: ReadonlySet<string> = new Set([' ', 'Enter']);

const hasShortcut = ({ altKey, ctrlKey, metaKey }: KeyboardEvent): boolean => altKey || ctrlKey || metaKey;

export const createTileCursor = ({ firstTile, onPaint, tilesPerSide }: TileCursorOptions): TileCursor => {
  const [chosenSpan, setSpan] = createSignal<TileSpan | undefined>(undefined);
  const span = (): TileSpan => chosenSpan() ?? { start: firstTile(), end: firstTile() };
  const fit = ({ x, y }: Tile): Tile => {
    const last = tilesPerSide() - 1;
    return { x: Math.min(last, Math.max(0, x)), y: Math.min(last, Math.max(0, y)) };
  };
  const tile = () => fit(span().end);
  const area = () => spanTiles(fit(span().start), tile());
  const move = (step: Tile, isMarking: boolean): void => {
    const end = fit({ x: tile().x + step.x, y: tile().y + step.y });
    setSpan({ start: isMarking ? fit(span().start) : end, end });
  };
  const paint = (): void => {
    onPaint(area());
    setSpan({ start: tile(), end: tile() });
  };
  const place = (tileNumber: number): void => {
    const side = tilesPerSide();
    const placedTile = { x: tileNumber % side, y: Math.floor(tileNumber / side) };
    setSpan({ start: placedTile, end: placedTile });
  };
  return {
    area,
    tile,
    place,
    takeKey: (event) => {
      const step = STEPS[event.key];
      if (hasShortcut(event) || !(step || PAINT_KEYS.has(event.key))) return;
      event.preventDefault();
      if (step) move(step, event.shiftKey);
      else paint();
    },
  };
};
