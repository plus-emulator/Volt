import type { FloorPlan, Room, Tile } from '@volt/world';
import type { PositionedFurniture } from '../furniture/compose-furniture.ts';
import type { FurnitureArt } from '../furniture/furniture-art.ts';
import type { Landscape, SidedAsset } from './landscape.ts';
import type { WindowViews } from './surface.ts';
import { buildWindowViews, findViewedWalls, type RoomWindow, type ViewedWall } from './window-views.ts';

const LEFT_WALL_ROTATION = 2;
const MILLISECONDS_BETWEEN_CLOUD_MOVES = 500;

type LandscapeLoader = (id: string) => Promise<Landscape | undefined>;

interface HungFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: { readonly art: FurnitureArt };
}

interface InteriorWalls {
  readonly floorPlan: FloorPlan;
  readonly entryTile: Tile | undefined;
  readonly walls: readonly ViewedWall[];
}

export class WindowScenery {
  readonly #room: Room;
  readonly #loadLandscape: LandscapeLoader;
  readonly #onChange: () => void;
  #landscapeId = '';
  #landscape: Landscape | undefined;
  #interior: InteriorWalls | undefined;
  #windowViews: WindowViews | undefined;
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(room: Room, loadLandscape: LandscapeLoader, onChange: () => void) {
    this.#room = room;
    this.#loadLandscape = loadLandscape;
    this.#onChange = onChange;
  }

  get windowViews(): WindowViews | undefined {
    return this.#windowViews;
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  update(hungFurniture: Iterable<HungFurniture>, masks: ReadonlyMap<string, SidedAsset>, now: number): void {
    this.#windowViews = undefined;
    this.#nextChangeAt = Number.POSITIVE_INFINITY;
    const windows = this.#findWindows(hungFurniture);
    if (windows.length === 0) return;
    const { appearance } = this.#room;
    if (appearance.landscape !== this.#landscapeId) void this.#load(appearance.landscape);
    const landscape = this.#landscape;
    if (!landscape) return;
    this.#windowViews = buildWindowViews(windows, { walls: this.#findWalls(), landscape, masks, now });
    if (landscape.clouds.length > 0) this.#nextChangeAt = now + MILLISECONDS_BETWEEN_CLOUD_MOVES;
  }

  #findWalls(): readonly ViewedWall[] {
    const { entryTile, floorPlan } = this.#room;
    if (this.#interior?.floorPlan !== floorPlan || this.#interior.entryTile !== entryTile) {
      const interiorFloor = entryTile ? floorPlan.withoutTile(entryTile) : floorPlan;
      this.#interior = { floorPlan, entryTile, walls: findViewedWalls(interiorFloor) };
    }
    return this.#interior.walls;
  }

  #findWindows(hungFurniture: Iterable<HungFurniture>): readonly RoomWindow[] {
    if (this.#room.appearance.hasHiddenWalls) return [];
    return Array.from(hungFurniture, ({ furniture: { position, rotation }, look }) => ({
      position,
      side: rotation === LEFT_WALL_ROTATION ? ('west' as const) : ('north' as const),
      maskName: look.art.maskName,
    })).filter(({ maskName }) => maskName !== '');
  }

  async #load(landscapeId: string): Promise<void> {
    this.#landscapeId = landscapeId;
    this.#landscape = undefined;
    const landscape = await this.#loadLandscape(landscapeId);
    if (landscapeId !== this.#landscapeId) return;
    this.#landscape = landscape;
    this.#onChange();
  }
}
