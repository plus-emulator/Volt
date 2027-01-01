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

const NORMAL_THICKNESS = 0;
const UNKNOWN_ENTRY_TILE = { x: 0, y: 0, rotation: 2 };

const readDraft = ({ appearance, entryTile, floorPlan }: Room, { isClubMember }: Player): FloorPlanDraft => ({
  plan: floorPlan,
  entryTile: entryTile ?? UNKNOWN_ENTRY_TILE,
  wallThickness: isClubMember ? appearance.wallThickness : NORMAL_THICKNESS,
  floorThickness: isClubMember ? appearance.floorThickness : NORMAL_THICKNESS,
});

export const createFloorDraft = ({ controls, player, room }: FloorSources) => {
  const [draft, setDraft] = createSignal(readDraft(room, player));
  const [brush, setBrush] = createSignal<FloorBrush>({ kind: 'draw', height: 0 });
  const [revertCount, setRevertCount] = createSignal(0);
  const [isLimitShown, setIsLimitShown] = createSignal(false);
  const occupiedTiles = followSource(controls.ownership, (source) => source.occupiedTiles);
  const occupiedKeys = createMemo(() => findOccupiedKeys(occupiedTiles() ?? []));
  let hasShownLimit = false;

  const paintOver = (base: FloorPlanDraft, tiles: readonly Tile[]) => {
    const reachableTiles = tiles.filter((tile) => canReach(brush(), base.plan, tile));
    const { allowedTiles, hasStoppedGrowing } = limitTiles(base.plan, reachableTiles, player.canBuildLargeFloors);
    const freeTiles =
      brush().kind === 'door' ? allowedTiles : allowedTiles.filter((tile) => !occupiedKeys().has(writeTileKey(tile)));
    setDraft(paintDraft(base, brush(), freeTiles));
    return { hasStoppedGrowing };
  };
  return {
    draft,
    brush,
    revertCount,
    occupiedKeys,
    isLimitShown,
    hideLimit: () => setIsLimitShown(false),
    startOver: () => {
      hasShownLimit = false;
      setDraft((previous) => ({
        ...previous,
        plan: room.floorPlan.withWallHeight(previous.plan.fixedWallHeight),
        entryTile: room.entryTile ?? UNKNOWN_ENTRY_TILE,
      }));
      setRevertCount((count) => count + 1);
      controls.commands.requestOccupiedTiles();
    },
    change: (part: Partial<FloorPlanDraft>) => setDraft((previous) => ({ ...previous, ...part })),
    changeBrush: (part: Partial<FloorBrush>) => setBrush((previous) => ({ ...previous, ...part })),
    takeHeight: (tile: Tile) => {
      const height = draft().plan.heightAt(tile);
      if (height !== undefined) setBrush((previous) => ({ ...previous, height }));
    },
    paintOver,
    paint: (tiles: readonly Tile[]) => {
      const { hasStoppedGrowing } = paintOver(draft(), tiles);
      if (!hasStoppedGrowing || hasShownLimit) return true;
      hasShownLimit = true;
      setIsLimitShown(true);
      return false;
    },
  };
};
