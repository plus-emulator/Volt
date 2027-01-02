import type { Doorway, FloorPlan, Room } from '@volt/world';
import type { PositionedFurniture } from '../furniture/compose-furniture.ts';
import type { FurnitureArt } from '../furniture/furniture-art.ts';
import { LEFT_WALL_ROTATION } from '../furniture/hang-furniture.ts';
import type { Landscape, SidedAsset } from './landscape.ts';
import type { RoomShell } from './room-shell.ts';
import type { Surface, WindowViews } from './surface.ts';
import { buildViews, findOpenings, findViewedWalls, type RoomWindow, type ViewedWall } from './window-views.ts';

const MILLISECONDS_BETWEEN_CLOUD_MOVES = 500;

type LandscapeLoader = (id: string) => Promise<Landscape | undefined>;

interface ScenerySources {
  readonly shell: RoomShell;
  readonly loadLandscape: LandscapeLoader;
  readonly onChange: () => void;
}

interface HungFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: { readonly art: FurnitureArt };
}

interface InteriorWalls {
  readonly floorPlan: FloorPlan;
  readonly doorway: Doorway | undefined;
  readonly walls: readonly ViewedWall[];
}

interface HungWindows {
  readonly hasHiddenWalls: boolean;
  readonly masks: ReadonlyMap<string, SidedAsset>;
  readonly windows: readonly RoomWindow[];
  readonly openings: readonly Surface[];
}

interface Scenery {
  readonly hungWindows: HungWindows;
  readonly walls: readonly ViewedWall[];
  readonly landscape: Landscape;
  readonly cloudMoveCount: number;
}

const listWindows = (hungFurniture: Iterable<HungFurniture>): readonly RoomWindow[] =>
  Array.from(hungFurniture, ({ furniture: { position, rotation }, look }) => ({
    position,
    side: rotation === LEFT_WALL_ROTATION ? ('west' as const) : ('north' as const),
    maskName: look.art.maskName,
  })).filter(({ maskName }) => maskName !== '');

const isSameScenery = (first: Scenery, second: Scenery | undefined): boolean =>
  first.hungWindows === second?.hungWindows &&
  first.walls === second.walls &&
  first.landscape === second.landscape &&
  first.cloudMoveCount === second.cloudMoveCount;

export class WindowScenery {
  readonly #room: Room;
  readonly #shell: RoomShell;
  readonly #loadLandscape: LandscapeLoader;
  readonly #onChange: () => void;
  #landscapeId = '';
  #landscape: Landscape | undefined;
  #interior: InteriorWalls | undefined;
  #hungWindows: HungWindows | undefined;
  #scenery: Scenery | undefined;
  #windowViews: WindowViews | undefined;
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(room: Room, { loadLandscape, onChange, shell }: ScenerySources) {
    this.#room = room;
    this.#shell = shell;
    this.#loadLandscape = loadLandscape;
    this.#onChange = onChange;
  }

  get windowViews(): WindowViews | undefined {
    return this.#windowViews;
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  lookAgain(): void {
    this.#hungWindows = undefined;
  }

  update(hungFurniture: Iterable<HungFurniture>, now: number): void {
    this.#nextChangeAt = Number.POSITIVE_INFINITY;
    const hungWindows = this.#findWindows(hungFurniture, this.#shell.patterns.masks);
    const landscape = hungWindows.windows.length > 0 ? this.#findLandscape() : undefined;
    const cloudMoveCount = landscape?.clouds.length ? Math.floor(now / MILLISECONDS_BETWEEN_CLOUD_MOVES) : 0;
    if (landscape?.clouds.length) this.#nextChangeAt = (cloudMoveCount + 1) * MILLISECONDS_BETWEEN_CLOUD_MOVES;
    this.#show(landscape && { hungWindows, walls: this.#findWalls(), landscape, cloudMoveCount });
  }

  #show(scenery: Scenery | undefined): void {
    if (scenery && isSameScenery(scenery, this.#scenery)) return;
    this.#scenery = scenery;
    this.#windowViews = scenery && {
      openings: scenery.hungWindows.openings,
      views: buildViews(scenery.hungWindows.windows, {
        walls: scenery.walls,
        landscape: scenery.landscape,
        now: scenery.cloudMoveCount * MILLISECONDS_BETWEEN_CLOUD_MOVES,
      }),
    };
  }

  #findLandscape(): Landscape | undefined {
    const { landscape } = this.#shell;
    if (landscape !== this.#landscapeId) void this.#load(landscape);
    return this.#landscape;
  }

  #findWalls(): readonly ViewedWall[] {
    const { doorway, floorPlan } = this.#room;
    if (this.#interior?.floorPlan !== floorPlan || this.#interior.doorway !== doorway) {
      const interiorFloor = doorway ? floorPlan.withoutTile(doorway) : floorPlan;
      this.#interior = { floorPlan, doorway, walls: findViewedWalls(interiorFloor) };
    }
    return this.#interior.walls;
  }

  #findWindows(hungFurniture: Iterable<HungFurniture>, masks: ReadonlyMap<string, SidedAsset>): HungWindows {
    const { hasHiddenWalls } = this.#room.appearance;
    if (this.#hungWindows?.masks !== masks || this.#hungWindows.hasHiddenWalls !== hasHiddenWalls) {
      const windows = hasHiddenWalls ? [] : listWindows(hungFurniture);
      this.#hungWindows = { hasHiddenWalls, masks, windows, openings: findOpenings(windows, masks) };
    }
    return this.#hungWindows;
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
