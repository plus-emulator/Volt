import type { Room } from '@volt/world';
import type { PositionedFurniture } from '../furniture/compose-furniture.ts';
import type { FurnitureArt } from '../furniture/furniture-art.ts';
import type { Landscape, SidedAsset } from './landscape.ts';
import type { WindowViews } from './surface.ts';
import { buildWindowViews, type RoomWindow } from './window-views.ts';

const DEFAULT_LANDSCAPE = 'default';
const LEFT_WALL_ROTATION = 2;
const MILLISECONDS_BETWEEN_CLOUD_MOVES = 500;

type LandscapeLoader = () => Promise<ReadonlyMap<string, Landscape>>;

interface HungFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: { readonly art: FurnitureArt };
}

export class WindowScenery {
  readonly #room: Room;
  readonly #loadLandscapes: LandscapeLoader;
  readonly #onChange: () => void;
  #landscapes: ReadonlyMap<string, Landscape> | undefined;
  #isLoading = false;
  #windowViews: WindowViews | undefined;
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(room: Room, loadLandscapes: LandscapeLoader, onChange: () => void) {
    this.#room = room;
    this.#loadLandscapes = loadLandscapes;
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
    const landscape = this.#findLandscape();
    if (!landscape) {
      void this.#load();
      return;
    }
    const { entryTile, floorPlan } = this.#room;
    const interiorFloor = entryTile ? floorPlan.withoutTile(entryTile) : floorPlan;
    this.#windowViews = buildWindowViews(windows, { floorPlan: interiorFloor, landscape, masks, now });
    if (landscape.clouds.length > 0) this.#nextChangeAt = now + MILLISECONDS_BETWEEN_CLOUD_MOVES;
  }

  #findLandscape(): Landscape | undefined {
    const { landscape } = this.#room.appearance;
    return this.#landscapes?.get(landscape) ?? this.#landscapes?.get(DEFAULT_LANDSCAPE);
  }

  #findWindows(hungFurniture: Iterable<HungFurniture>): readonly RoomWindow[] {
    if (this.#room.appearance.hasHiddenWalls) return [];
    return Array.from(hungFurniture, ({ furniture: { position, rotation }, look }) => ({
      position,
      side: rotation === LEFT_WALL_ROTATION ? ('west' as const) : ('north' as const),
      maskName: look.art.maskName,
    })).filter(({ maskName }) => maskName !== '');
  }

  async #load(): Promise<void> {
    if (this.#isLoading) return;
    this.#isLoading = true;
    this.#landscapes = await this.#loadLandscapes();
    this.#onChange();
  }
}
