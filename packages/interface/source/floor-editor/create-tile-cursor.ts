import { listAreaTiles, spanTiles, type Tile, type TileArea } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { FloorDraft } from './create-floor-draft.ts';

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

export const createTileCursor = (floor: FloorDraft) => {
  const [chosenSpan, setSpan] = createSignal<TileSpan | undefined>(undefined);
  const span = (): TileSpan => chosenSpan() ?? { start: floor.draft().entryTile, end: floor.draft().entryTile };
  const columns = () => floor.draft().plan.width + 1;
  const rows = () => floor.draft().plan.length + 1;
  const fit = ({ x, y }: Tile): Tile => ({
    x: Math.min(columns() - 1, Math.max(0, x)),
    y: Math.min(rows() - 1, Math.max(0, y)),
  });
  const tile = () => fit(span().end);
  const area: Accessor<TileArea> = () => spanTiles(fit(span().start), tile());
  const move = (step: Tile, isMarking: boolean): void => {
    const end = fit({ x: tile().x + step.x, y: tile().y + step.y });
    setSpan({ start: isMarking ? fit(span().start) : end, end });
  };
  const paint = (): void => {
    floor.paint(listAreaTiles(area()));
    setSpan({ start: tile(), end: tile() });
  };
  return {
    area,
    tile,
    tileCount: () => columns() * rows(),
    tileNumber: () => tile().y * columns() + tile().x,
    place: (tileNumber: number): void => {
      const placedTile = { x: tileNumber % columns(), y: Math.floor(tileNumber / columns()) };
      setSpan({ start: placedTile, end: placedTile });
    },
    takeKey: (event: KeyboardEvent): void => {
      const step = STEPS[event.key];
      if (hasShortcut(event) || !(step || PAINT_KEYS.has(event.key))) return;
      event.preventDefault();
      if (step) move(step, event.shiftKey);
      else paint();
    },
  };
};
