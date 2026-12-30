import {
  type FloorPlanDraft,
  listAreaTiles,
  type Ownership,
  type Room,
  type TileArea,
  trimPlan,
  writeTileKey,
} from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { findOccupiedKeys, type FloorBrush, paintDraft } from './floor-brush.ts';

const UNKNOWN_ENTRY_TILE = { x: 0, y: 0, rotation: 2 };

const readDraft = ({ appearance, entryTile, floorPlan }: Room): FloorPlanDraft => ({
  plan: trimPlan(floorPlan),
  entryTile: entryTile ?? UNKNOWN_ENTRY_TILE,
  wallThickness: appearance.wallThickness,
  floorThickness: appearance.floorThickness,
});

export const createFloorDraft = (room: Room, ownership: Ownership) => {
  const [draft, setDraft] = createSignal(readDraft(room));
  const [brush, setBrush] = createSignal<FloorBrush>({ kind: 'draw', height: 0 });
  const occupiedTiles = followSource(ownership, (source) => source.occupiedTiles);
  const occupiedKeys = createMemo(() => findOccupiedKeys(occupiedTiles() ?? []));
  return {
    draft,
    brush,
    occupiedKeys,
    startOver: () => setDraft(readDraft(room)),
    change: (part: Partial<FloorPlanDraft>) => setDraft((previous) => ({ ...previous, ...part })),
    changeBrush: (part: Partial<FloorBrush>) => setBrush((previous) => ({ ...previous, ...part })),
    paint: (area: TileArea) => {
      const tiles = listAreaTiles(area);
      const freeTiles =
        brush().kind === 'door' ? tiles : tiles.filter((tile) => !occupiedKeys().has(writeTileKey(tile)));
      setDraft((previous) => paintDraft(previous, brush(), freeTiles));
    },
  };
};
