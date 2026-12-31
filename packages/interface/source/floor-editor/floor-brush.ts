import { changeTiles, type FloorPlan, type FloorPlanDraft, HIGHEST_FLOOR, type Tile, writeTileKey } from '@volt/world';

export type BrushKind = 'draw' | 'raise' | 'lower' | 'erase' | 'door';

export interface FloorBrush {
  readonly kind: BrushKind;
  readonly height: number;
}

type HeightChange = (height: number | undefined, brushHeight: number) => number | undefined;

const HEIGHT_CHANGES: Readonly<Record<Exclude<BrushKind, 'door'>, HeightChange>> = {
  draw: (_height, brushHeight) => brushHeight,
  raise: (height) => (height === undefined ? undefined : Math.min(HIGHEST_FLOOR, height + 1)),
  lower: (height) => (height === undefined ? undefined : Math.max(0, height - 1)),
  erase: () => undefined,
};
const GROWING_BRUSHES: ReadonlySet<BrushKind> = new Set(['draw', 'erase']);

export const findOccupiedKeys = (occupiedTiles: readonly Tile[]): ReadonlySet<string> =>
  new Set(occupiedTiles.map(writeTileKey));

export const canReach = ({ kind }: FloorBrush, plan: FloorPlan, { x, y }: Tile): boolean =>
  x >= 0 && y >= 0 && (GROWING_BRUSHES.has(kind) || (x < plan.width && y < plan.length));

export const paintDraft = (
  draft: FloorPlanDraft,
  { height, kind }: FloorBrush,
  tiles: readonly Tile[],
): FloorPlanDraft => {
  if (kind !== 'door') {
    return { ...draft, plan: changeTiles(draft.plan, tiles, (tileHeight) => HEIGHT_CHANGES[kind](tileHeight, height)) };
  }
  const doorTile = tiles.find((tile) => draft.plan.heightAt(tile) !== undefined);
  return doorTile ? { ...draft, entryTile: { ...doorTile, rotation: draft.entryTile.rotation } } : draft;
};
