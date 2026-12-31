import { type FloorPlanDraft, type Player, type Room, type Tile, writeTileKey } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { canReach, findOccupiedKeys, type FloorBrush, paintDraft } from './floor-brush.ts';
import { limitTiles } from './limit-tiles.ts';

interface FloorSources {
  readonly room: Room;
  readonly controls: OwnershipControls;
  readonly player: Player;
}

export type FloorDraft = ReturnType<typeof createFloorDraft>;

const UNKNOWN_ENTRY_TILE = { x: 0, y: 0, rotation: 2 };

const readDraft = ({ appearance, entryTile, floorPlan }: Room): FloorPlanDraft => ({
  plan: floorPlan,
  entryTile: entryTile ?? UNKNOWN_ENTRY_TILE,
  wallThickness: appearance.wallThickness,
  floorThickness: appearance.floorThickness,
});

export const createFloorDraft = ({ controls, player, room }: FloorSources) => {
  const [draft, setDraft] = createSignal(readDraft(room));
  const [brush, setBrush] = createSignal<FloorBrush>({ kind: 'draw', height: 0 });
  const [isLimitShown, setIsLimitShown] = createSignal(false);
  const occupiedTiles = followSource(controls.ownership, (source) => source.occupiedTiles);
  const occupiedKeys = createMemo(() => findOccupiedKeys(occupiedTiles() ?? []));
  let hasShownLimit = false;

  const paintOver = (base: FloorPlanDraft, tiles: readonly Tile[]): number => {
    const reachableTiles = tiles.filter((tile) => canReach(brush(), base.plan, tile));
    const allowedTiles = limitTiles(base.plan, reachableTiles, player.canBuildLargeFloors);
    const freeTiles =
      brush().kind === 'door' ? allowedTiles : allowedTiles.filter((tile) => !occupiedKeys().has(writeTileKey(tile)));
    setDraft(paintDraft(base, brush(), freeTiles));
    return reachableTiles.length - allowedTiles.length;
  };
  return {
    draft,
    brush,
    occupiedKeys,
    isLimitShown,
    hideLimit: () => setIsLimitShown(false),
    startOver: () => {
      hasShownLimit = false;
      setDraft(readDraft(room));
      controls.commands.requestOccupiedTiles();
    },
    change: (part: Partial<FloorPlanDraft>) => setDraft((previous) => ({ ...previous, ...part })),
    changeBrush: (part: Partial<FloorBrush>) => setBrush((previous) => ({ ...previous, ...part })),
    takeHeight: (tile: Tile) => {
      const height = draft().plan.heightAt(tile);
      if (height !== undefined) setBrush((previous) => ({ ...previous, height }));
    },
    paintOver,
    paint: (tiles: readonly Tile[]): boolean => {
      const refusedCount = paintOver(draft(), tiles);
      if (refusedCount === 0 || hasShownLimit) return true;
      hasShownLimit = true;
      setIsLimitShown(true);
      return false;
    },
  };
};
