import {
  type FloorFurniture,
  type FurnitureReference,
  listAreaTiles,
  type MoodLightPreset,
  type Position,
  type Room,
  type RoomChange,
  type Tile,
  type TileArea,
} from '@volt/world';
import { type AvatarArtSource, AvatarCast } from './avatar/avatar-cast.ts';
import { CompanionCarrier } from './avatar/companion-carrier.ts';
import { turnFurniture } from './furniture/fit-furniture.ts';
import { FloorCarrier } from './furniture/floor-carrier.ts';
import type { FurnitureArt } from './furniture/furniture-art.ts';
import { FurnitureDisplay, type FurnitureLookLoader } from './furniture/furniture-display.ts';
import { hangFurniture } from './furniture/hang-furniture.ts';
import { Highlights } from './furniture/highlights.ts';
import { WallCarrier } from './furniture/wall-carrier.ts';
import { findSpriteOwner } from './find-sprite-owner.ts';
import { findTile } from './find-tile.ts';
import { type Point, projectPosition } from './projection.ts';
import type { Sprite, SpriteOwner } from './sprite.ts';
import { buildSurfaces, type RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { Landscape } from './surfaces/landscape.ts';
import { RoomLight } from './surfaces/room-light.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import type { SurfacePatterns } from './surfaces/surface-patterns.ts';
import { placeTileCursor } from './surfaces/tile-cursor.ts';
import { WindowScenery } from './surfaces/window-scenery.ts';

interface ArtSource extends AvatarArtSource {
  readonly loadFurnitureLook: FurnitureLookLoader;
  readonly loadLandscapes: () => Promise<ReadonlyMap<string, Landscape>>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

const DOORSTEP = 0.5;
const AREA_DEPTH = Number.NEGATIVE_INFINITY;
const EMPTY_PATTERNS: SurfacePatterns = {
  floors: new Map(),
  walls: new Map(),
  masks: new Map(),
  tileCursor: undefined,
};

const sortByDepth = (sprites: readonly Sprite[]): readonly Sprite[] =>
  sprites.toSorted((first, second) => second.depth - first.depth);

export class RoomScene {
  readonly floorCarrier: FloorCarrier;
  readonly wallCarrier: WallCarrier;
  readonly companionCarrier: CompanionCarrier;
  readonly highlights = new Highlights(() => this.#refresh());
  readonly #room: Room;
  readonly #artSource: ArtSource;
  readonly #onChange: () => void;
  readonly #floorFurniture: FurnitureDisplay;
  readonly #wallFurniture: FurnitureDisplay;
  readonly #avatars: AvatarCast;
  readonly #light: RoomLight;
  #patterns = EMPTY_PATTERNS;
  readonly #scenery: WindowScenery;
  #surfaces: RoomSurfaces | undefined;
  #layers: readonly SceneLayer[] = [];
  #pointedTile: Tile | undefined;
  #markedArea: TileArea | undefined;
  #isStale = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#light = new RoomLight(room);
    this.#artSource = artSource;
    this.#onChange = onChange;
    const displayOptions = { loadLook: artSource.loadFurnitureLook, onChange: () => this.#refresh() };
    this.#floorFurniture = new FurnitureDisplay({
      ...displayOptions,
      kind: 'floor',
      findFurniture: (id) => room.floorFurniture.get(id),
    });
    this.#wallFurniture = new FurnitureDisplay({
      ...displayOptions,
      kind: 'wall',
      findFurniture: (id) => {
        const furniture = room.wallFurniture.get(id);
        return furniture && hangFurniture(furniture, room);
      },
    });
    this.floorCarrier = new FloorCarrier(room, this.#floorFurniture);
    this.wallCarrier = new WallCarrier(room, this.#wallFurniture);
    this.#scenery = new WindowScenery(room, artSource.loadLandscapes, () => this.#refresh());
    this.#avatars = new AvatarCast(room, artSource, onChange);
    this.companionCarrier = new CompanionCarrier({ room, cast: this.#avatars, onChange: () => this.#refresh() });
    room.subscribe((change) => this.#follow(change));
    void this.#loadPatterns();
  }

  get layers(): readonly SceneLayer[] {
    return this.#layers;
  }

  get light(): number {
    return this.#light.color;
  }

  get nextChangeAt(): number {
    return Math.min(
      this.#floorFurniture.nextChangeAt,
      this.#wallFurniture.nextChangeAt,
      this.#scenery.nextChangeAt,
      this.#avatars.nextChangeAt,
      this.#light.nextChangeAt,
    );
  }

  findOwnerAt(point: Point): SpriteOwner | undefined {
    return findSpriteOwner(this.#layers.at(-1)?.sprites ?? [], point);
  }

  findAvatarPoint(roomIndex: number): Point | undefined {
    const position = this.#avatars.locate(roomIndex);
    return position && projectPosition(position);
  }

  findFurnitureArt({ id, kind }: FurnitureReference): FurnitureArt | undefined {
    return (kind === 'floor' ? this.#floorFurniture : this.#wallFurniture).findArt(id);
  }

  previewLight(preset: MoodLightPreset | undefined): void {
    this.#light.show(preset);
    this.#refresh();
  }

  findTurnedFurniture(furniture: FloorFurniture): FloorFurniture | undefined {
    const art = this.#floorFurniture.findArt(furniture.id);
    return art && turnFurniture(furniture, art);
  }

  findWalkTile(point: Point): Tile | undefined {
    const owner = this.findOwnerAt(point);
    if (owner?.kind === 'floor') return this.#floorFurniture.findSeatTile(owner.id, point);
    return owner ? undefined : findTile(point, this.#room.floorPlan);
  }

  pointAt(point: Point | undefined): void {
    const { companionCarrier, floorCarrier, wallCarrier } = this;
    const hasCargo = floorCarrier.carriedId !== undefined || wallCarrier.carriedId !== undefined;
    const isCarrying = hasCargo || companionCarrier.isCarrying;
    const tile = point && findTile(point, this.#room.stackingMap);
    this.#moveCursor(point && !isCarrying ? this.findWalkTile(point) : undefined);
    floorCarrier.pointAt(tile);
    companionCarrier.pointAt(tile);
    wallCarrier.pointAt(point);
  }

  markArea(area: TileArea | undefined): void {
    this.#markedArea = area;
    this.#refresh();
  }

  update(now: number): void {
    const changes = [
      this.#floorFurniture.update(now),
      this.#wallFurniture.update(now),
      this.#avatars.update(now),
      this.#light.update(now),
      this.#scenery.nextChangeAt <= now,
      this.#isStale,
    ];
    if (!changes.includes(true)) return;
    this.#surfaces ??= buildSurfaces(this.#room, this.#patterns);
    this.#scenery.update(this.#wallFurniture.placedFurniture, this.#patterns.masks, now);
    this.#layers = this.#arrangeLayers(this.#light.illuminate(this.#surfaces));
    this.#isStale = false;
  }

  #follow(change: RoomChange): void {
    if (change.kind === 'cleared') {
      this.#floorFurniture.clear();
      this.#wallFurniture.clear();
    }
    if (change.kind === 'surfaces' || change.kind === 'cleared') this.#surfaces = undefined;
    if (change.kind === 'surfaces') this.#rehangWallFurniture();
    if (change.kind === 'furniture') this.#followFurniture(change.furniture);
    this.#avatars.follow(change);
    this.#light.follow(change);
    this.#refresh();
  }

  #followFurniture({ id, kind }: FurnitureReference): void {
    void (kind === 'floor' ? this.#floorFurniture : this.#wallFurniture).follow(id);
  }

  #rehangWallFurniture(): void {
    for (const id of this.#room.wallFurniture.keys()) void this.#wallFurniture.follow(id);
  }

  async #loadPatterns(): Promise<void> {
    this.#patterns = await this.#artSource.loadSurfacePatterns();
    this.#surfaces = undefined;
    this.#refresh();
  }

  #moveCursor(tile: Tile | undefined): void {
    if (tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y) return;
    this.#pointedTile = tile;
    this.#refresh();
  }

  #refresh(): void {
    this.#isStale = true;
    this.#onChange();
  }

  #arrangeLayers({ doorway, interior }: RoomSurfaces): readonly SceneLayer[] {
    const doorwaySprites: Sprite[] = [];
    const furnitureSprites = [...this.#floorFurniture.sprites, ...this.#wallFurniture.sprites];
    const interiorSprites = [...this.highlights.apply(furnitureSprites), ...this.#placeCursors()];
    for (const { position, sprites } of this.#avatars.members) {
      (this.#isInDoorway(position) ? doorwaySprites : interiorSprites).push(...sprites);
    }
    return [
      { surfaces: doorway, windowViews: undefined, sprites: sortByDepth(doorwaySprites) },
      { surfaces: interior, windowViews: this.#scenery.windowViews, sprites: sortByDepth(interiorSprites) },
    ];
  }

  #placeCursors(): readonly Sprite[] {
    const { tileCursor } = this.#patterns;
    if (!tileCursor) return [];
    const place = (tile: Tile): readonly Sprite[] => {
      const z = this.#room.floorPlan.heightAt(tile);
      return z === undefined ? [] : [placeTileCursor({ ...tile, z }, tileCursor)];
    };
    if (this.#markedArea) {
      return listAreaTiles(this.#markedArea)
        .flatMap(place)
        .map((cursor) => ({ ...cursor, depth: AREA_DEPTH }));
    }
    return this.#pointedTile ? place(this.#pointedTile) : [];
  }

  #isInDoorway({ x, y }: Position): boolean {
    const { appearance, entryTile } = this.#room;
    return !appearance.hasHiddenWalls && entryTile?.y === Math.round(y) && x < entryTile.x + DOORSTEP;
  }
}
