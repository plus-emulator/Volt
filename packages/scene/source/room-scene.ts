import {
  type Backdrop,
  type FloorFurniture,
  type FurnitureReference,
  type MoodLightPreset,
  readBackdrop,
  type Room,
  type RoomChange,
  type Tile,
} from '@volt/world';
import { arrangeLayers } from './arrange-layers.ts';
import { type AvatarArtSource, AvatarCast } from './avatar/avatar-cast.ts';
import { CompanionCarrier } from './avatar/companion-carrier.ts';
import { turnFurniture } from './furniture/fit-furniture.ts';
import { FloorCarrier } from './furniture/floor-carrier.ts';
import type { FurnitureArt } from './furniture/furniture-art.ts';
import { FurnitureDisplay, type FurnitureLookLoader, type PictureLoader } from './furniture/furniture-display.ts';
import { FurnitureSounds } from './furniture/furniture-sounds.ts';
import { hangFurniture } from './furniture/hang-furniture.ts';
import { Highlights } from './furniture/highlights.ts';
import { WallCarrier } from './furniture/wall-carrier.ts';
import { findSpriteOwner } from './find-sprite-owner.ts';
import { findTile } from './find-tile.ts';
import type { LampLight, LampSettings } from './lamps/lamp-light.ts';
import { RoomLamps } from './lamps/room-lamps.ts';
import { type Point, projectPosition } from './projection.ts';
import type { SpriteOwner } from './sprite.ts';
import { buildSurfaces, type RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { Landscape } from './surfaces/landscape.ts';
import { RoomLight } from './surfaces/room-light.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import { EMPTY_PATTERNS, type SurfacePatterns } from './surfaces/surface-patterns.ts';
import { TileMarks } from './surfaces/tile-marks.ts';
import { WindowScenery } from './surfaces/window-scenery.ts';

interface ArtSource extends AvatarArtSource {
  readonly loadFurnitureLook: FurnitureLookLoader;
  readonly loadPicture: PictureLoader;
  readonly loadLandscapes: () => Promise<ReadonlyMap<string, Landscape>>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

export class RoomScene {
  readonly floorCarrier: FloorCarrier;
  readonly wallCarrier: WallCarrier;
  readonly companionCarrier: CompanionCarrier;
  readonly tileMarks = new TileMarks(() => this.#refresh());
  readonly furnitureSounds = new FurnitureSounds();
  readonly highlights = new Highlights(() => this.#refresh());
  readonly #room: Room;
  readonly #artSource: ArtSource;
  readonly #onChange: () => void;
  readonly #floorFurniture: FurnitureDisplay;
  readonly #wallFurniture: FurnitureDisplay;
  readonly #avatars: AvatarCast;
  readonly #light: RoomLight;
  readonly #lamps = new RoomLamps();
  #patterns = EMPTY_PATTERNS;
  readonly #scenery: WindowScenery;
  #surfaces: RoomSurfaces | undefined;
  #layers: readonly SceneLayer[] = [];
  #isStale = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#light = new RoomLight(room, () => this.#findBackdrop());
    this.#artSource = artSource;
    this.#onChange = onChange;
    const { loadFurnitureLook: loadLook, loadPicture } = artSource;
    const displayOptions = {
      loadLook,
      loadPicture,
      onChange: () => this.#refresh(),
      onStateChange: this.furnitureSounds.follow,
    };
    this.#floorFurniture = new FurnitureDisplay({
      ...displayOptions,
      onChange: () => {
        this.#light.lookAgain();
        this.#refresh();
      },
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

  get lampLight(): LampLight | undefined {
    return this.#lamps.light;
  }

  get backdrop(): number {
    return this.#light.backdrop;
  }

  get nextChangeAt(): number {
    return Math.min(
      this.#floorFurniture.nextChangeAt,
      this.#wallFurniture.nextChangeAt,
      this.#scenery.nextChangeAt,
      this.#avatars.nextChangeAt,
      this.#light.nextChangeAt,
      this.#lamps.nextChangeAt,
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

  readonly showLamps = (settings: LampSettings): (() => void) => {
    this.#lamps.show(settings);
    this.#refresh();
    return () => {
      this.#lamps.show(undefined);
      this.#refresh();
    };
  };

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
    this.tileMarks.pointAt(point && !isCarrying ? this.findWalkTile(point) : undefined);
    floorCarrier.pointAt(tile);
    companionCarrier.pointAt(tile);
    wallCarrier.pointAt(point);
  }

  update(now: number): void {
    const changes = [
      this.#floorFurniture.update(now),
      this.#wallFurniture.update(now),
      this.#avatars.update(now),
      this.#light.update(now),
      this.#scenery.nextChangeAt <= now,
      this.#lamps.nextChangeAt <= now,
      this.#isStale,
    ];
    if (!changes.includes(true)) return;
    this.#surfaces ??= buildSurfaces(this.#room, this.#patterns);
    this.#scenery.update(this.#wallFurniture.placedFurniture, this.#patterns.masks, now);
    this.#lamps.update(
      {
        floorFurniture: this.#floorFurniture.placedFurniture,
        wallFurniture: this.#wallFurniture.placedFurniture,
        avatars: this.#avatars.members,
      },
      now,
    );
    const furnitureSprites = [...this.#floorFurniture.sprites, ...this.#wallFurniture.sprites];
    this.#layers = arrangeLayers(this.#room, {
      surfaces: this.#light.illuminate(this.#surfaces),
      windowViews: this.#scenery.windowViews,
      furnishings: [
        ...this.highlights.apply(furnitureSprites),
        ...this.tileMarks.place(this.#room.floorPlan, this.#patterns.tileCursor),
      ],
      avatars: this.#avatars.members,
    });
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

  #findBackdrop(): Backdrop | undefined {
    const toner = this.#floorFurniture.placedFurniture.find(({ look }) => look.art.purpose === 'backdrop');
    return toner && readBackdrop(toner.furniture);
  }

  async #loadPatterns(): Promise<void> {
    this.#patterns = await this.#artSource.loadSurfacePatterns();
    this.#surfaces = undefined;
    this.#refresh();
  }

  #refresh(): void {
    this.#isStale = true;
    this.#onChange();
  }
}
