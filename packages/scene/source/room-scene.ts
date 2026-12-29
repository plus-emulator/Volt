import type { FloorFurniture, FurnitureReference, MoodLightPreset, Room, RoomChange, Tile } from '@volt/world';
import { type AvatarArtSource, AvatarCast } from './avatar/avatar-cast.ts';
import { CompanionCarrier } from './avatar/companion-carrier.ts';
import type { DarkArea } from './dark-area.ts';
import { type Dresser, Dressers } from './dressers.ts';
import { turnFurniture } from './furniture/fit-furniture.ts';
import { FloorCarrier } from './furniture/floor-carrier.ts';
import { Furnishings, type FurnitureArtSource } from './furniture/furnishings.ts';
import type { FurnitureArt } from './furniture/furniture-art.ts';
import { Highlights } from './furniture/highlights.ts';
import { WallCarrier } from './furniture/wall-carrier.ts';
import { findSpriteOwner } from './find-sprite-owner.ts';
import { findTile } from './find-tile.ts';
import type { LampLight } from './lamps/lamp-light.ts';
import { RoomLamps } from './lamps/room-lamps.ts';
import { LayerArranger } from './layer-arranger.ts';
import { type Point, projectPosition } from './projection.ts';
import type { Sprite, SpriteOwner } from './sprite.ts';
import { buildSurfaces, type RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { Landscape } from './surfaces/landscape.ts';
import { RoomLight } from './surfaces/room-light.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import { EMPTY_PATTERNS, type SurfacePatterns } from './surfaces/surface-patterns.ts';
import { TileMarks } from './surfaces/tile-marks.ts';
import { WindowScenery } from './surfaces/window-scenery.ts';

interface ArtSource extends AvatarArtSource, FurnitureArtSource {
  readonly loadLandscape: (id: string) => Promise<Landscape | undefined>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

interface DressSource {
  readonly subscribe: (listener: () => void) => () => void;
}

type WalkTileFinder = (point: Point, owner: SpriteOwner | undefined) => Tile | undefined;

export class RoomScene {
  readonly floorCarrier: FloorCarrier;
  readonly wallCarrier: WallCarrier;
  readonly companionCarrier: CompanionCarrier;
  readonly tileMarks: TileMarks;
  readonly highlights = new Highlights(() => this.#renewFurniture());
  readonly lamps = new RoomLamps(() => this.#renewFurniture());
  readonly #room: Room;
  readonly #artSource: ArtSource;
  readonly #onChange: () => void;
  readonly #furnishings: Furnishings;
  readonly #avatars: AvatarCast;
  readonly #light: RoomLight;
  readonly #dressers = new Dressers();
  readonly #arranger = new LayerArranger();
  #patterns = EMPTY_PATTERNS;
  readonly #scenery: WindowScenery;
  #surfaces: RoomSurfaces | undefined;
  #furnitureSprites: readonly Sprite[] = [];
  #layers: readonly SceneLayer[] = [];
  #pointedOwner: SpriteOwner | undefined;
  #hasNewFurniture = false;
  #isStale = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#light = new RoomLight(room, () => this.#furnishings.backdrop);
    this.#artSource = artSource;
    this.#onChange = onChange;
    this.tileMarks = new TileMarks(artSource.loadRareMarks, () => this.#refresh());
    this.#furnishings = new Furnishings({
      room,
      artSource,
      onFloorChange: () => {
        this.#light.lookAgain();
        this.#renewFurniture();
      },
      onWallChange: () => this.#renewFurniture(),
    });
    this.floorCarrier = new FloorCarrier(room, this.#furnishings.floor);
    this.wallCarrier = new WallCarrier(room, this.#furnishings.wall);
    this.#scenery = new WindowScenery(room, artSource.loadLandscape, () => this.#refresh());
    this.#avatars = new AvatarCast(room, artSource, onChange);
    this.companionCarrier = new CompanionCarrier({ room, cast: this.#avatars, onChange: () => this.#refresh() });
    room.subscribe((change) => this.#follow(change));
    void this.#loadPatterns();
  }

  get furnitureSounds(): Furnishings['sounds'] {
    return this.#furnishings.sounds;
  }

  get layers(): readonly SceneLayer[] {
    return this.#layers;
  }

  get light(): number {
    return this.#light.color;
  }

  get lampLight(): LampLight | undefined {
    return this.lamps.light;
  }

  get darkArea(): DarkArea | undefined {
    return this.#dressers.darkArea;
  }

  get backdrop(): number {
    return this.#light.backdrop;
  }

  get nextChangeAt(): number {
    return Math.min(
      this.#furnishings.nextChangeAt,
      this.#dressers.nextChangeAt,
      this.#scenery.nextChangeAt,
      this.#avatars.nextChangeAt,
      this.#light.nextChangeAt,
      this.lamps.nextChangeAt,
    );
  }

  findOwnerAt(point: Point): SpriteOwner | undefined {
    return findSpriteOwner(this.#layers, point);
  }

  findAvatarPoint(roomIndex: number): Point | undefined {
    const position = this.#avatars.locate(roomIndex);
    return position && projectPosition(position);
  }

  findFurnitureArt(furniture: FurnitureReference): FurnitureArt | undefined {
    return this.#furnishings.findArt(furniture);
  }

  findFurniturePoint({ id, kind }: FurnitureReference): Point | undefined {
    return this.#furnishings[kind].findPoint(id);
  }

  findFurnitureTop({ id, kind }: FurnitureReference): Point | undefined {
    return this.#furnishings[kind].findTop(id);
  }

  addDresser(dresser: Dresser, source: DressSource): void {
    this.#dressers.add(dresser);
    const showDress = (): void => (dresser.canDressFurniture ? this.#renewFurniture() : this.#refresh());
    source.subscribe(showDress);
    showDress();
  }

  previewLight(preset: MoodLightPreset | undefined): void {
    this.#light.show(preset);
    this.#refresh();
  }

  findTurnedFurniture(furniture: FloorFurniture): FloorFurniture | undefined {
    const art = this.#furnishings.floor.findArt(furniture.id);
    return art && turnFurniture(furniture, art);
  }

  readonly findWalkTile: WalkTileFinder = (point, owner) => {
    if (owner?.kind === 'floor') return this.#furnishings.floor.findSeatTile(owner.id, point);
    return owner ? undefined : findTile(point, this.#room.floorPlan);
  };

  get pointedOwner(): SpriteOwner | undefined {
    return this.#pointedOwner;
  }

  get #isCarrying(): boolean {
    const { companionCarrier, floorCarrier, wallCarrier } = this;
    return floorCarrier.carriedId !== undefined || wallCarrier.carriedId !== undefined || companionCarrier.isCarrying;
  }

  pointAt(point: Point | undefined, findMarkedTile = this.findWalkTile): void {
    const tile = point && findTile(point, this.#room.stackingMap);
    const freePoint = this.#isCarrying ? undefined : point;
    this.#pointedOwner = freePoint && this.findOwnerAt(freePoint);
    const isOverSeat = freePoint && this.findWalkTile(freePoint, this.#pointedOwner) !== undefined;
    const seatHeight = isOverSeat ? this.#furnishings.findSeatHeight(this.#pointedOwner) : undefined;
    this.tileMarks.pointAt(freePoint && findMarkedTile(freePoint, this.#pointedOwner), seatHeight);
    this.floorCarrier.pointAt(tile);
    this.companionCarrier.pointAt(tile);
    this.wallCarrier.pointAt(point);
  }

  update(now: number): void {
    const hasNewFurniture = this.#furnishings.update(now) || this.#hasNewFurniture;
    const changes = [
      this.#isStale,
      hasNewFurniture,
      this.#avatars.update(now),
      this.#light.update(now),
      this.#scenery.nextChangeAt <= now,
      this.lamps.nextChangeAt <= now,
      this.#dressers.nextChangeAt <= now,
    ];
    if (!changes.includes(true)) return;
    const { floor, wall } = this.#furnishings;
    this.#surfaces ??= buildSurfaces(this.#room, this.#patterns);
    this.#scenery.update(wall.placedFurniture, this.#patterns.masks, now);
    this.lamps.update(
      {
        hasNewFurniture,
        floorFurniture: floor.placedFurniture,
        wallFurniture: wall.placedFurniture,
        avatars: this.#avatars.members,
      },
      now,
    );
    if (this.#dressers.prepare(now) || hasNewFurniture) {
      this.#furnitureSprites = this.highlights.apply(this.#dressers.dressFurniture(this.#furnishings));
    }
    this.#layers = this.#arranger.arrange(this.#room, {
      surfaces: this.#light.illuminate(this.#surfaces),
      windowViews: this.#scenery.windowViews,
      furnishings: this.#furnitureSprites,
      tileMarks: this.tileMarks.place(this.#room.floorPlan, this.#patterns.tileCursor),
      avatars: this.#dressers.dressAvatars(this.#avatars.members),
    });
    this.#hasNewFurniture = false;
    this.#isStale = false;
  }

  #follow(change: RoomChange): void {
    if (change.kind === 'cleared') this.#furnishings.clear();
    if (change.kind === 'surfaces' || change.kind === 'cleared') this.#surfaces = undefined;
    if (change.kind === 'surfaces') this.#furnishings.rehang();
    if (change.kind === 'furniture') this.#furnishings.follow(change.furniture);
    this.#avatars.follow(change);
    this.#light.follow(change);
    this.#refresh();
  }

  async #loadPatterns(): Promise<void> {
    this.#patterns = await this.#artSource.loadSurfacePatterns();
    this.#surfaces = undefined;
    this.#refresh();
  }

  #renewFurniture(): void {
    this.#hasNewFurniture = true;
    this.#refresh();
  }

  #refresh(): void {
    this.#isStale = true;
    this.#onChange();
  }
}
