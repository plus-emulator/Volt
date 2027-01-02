import type { FloorFurniture, FurnitureReference, MoodLightPreset, Room, RoomChange } from '@volt/world';
import { type AvatarArtSource, AvatarCast } from './avatar/avatar-cast.ts';
import { CompanionCarrier } from './avatar/companion-carrier.ts';
import type { DarkArea } from './dark-area.ts';
import { type Dresser, Dressers } from './dressers.ts';
import { type DrawUrgency, type FrameBudget, isHeldBack } from './frame-budget.ts';
import { turnFurniture } from './furniture/fit-furniture.ts';
import { DressedFurniture } from './furniture/dressed-furniture.ts';
import { FloorCarrier } from './furniture/floor-carrier.ts';
import { Furnishings, type FurnitureArtSource } from './furniture/furnishings.ts';
import type { FurnitureArt } from './furniture/furniture-art.ts';
import type { FurnitureChange } from './furniture/furniture-display.ts';
import { WallCarrier } from './furniture/wall-carrier.ts';
import { findSpriteOwner } from './find-sprite-owner.ts';
import { Highlights } from './highlights.ts';
import type { LampLight } from './lamps/lamp-light.ts';
import type { RoomLamps } from './lamps/room-lamps.ts';
import { LayerArranger } from './layer-arranger.ts';
import type { Point } from './projection.ts';
import { ScenePointer } from './scene-pointer.ts';
import type { SpriteOwner } from './sprite.ts';
import type { Landscape } from './surfaces/landscape.ts';
import type { MarkedArea } from './surfaces/marked-area.ts';
import { RoomLight } from './surfaces/room-light.ts';
import { type Decorations, RoomShell, type SurfaceArtSource } from './surfaces/room-shell.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import { TileMarks } from './surfaces/tile-marks.ts';
import { WindowScenery } from './surfaces/window-scenery.ts';

interface ArtSource extends AvatarArtSource, FurnitureArtSource, SurfaceArtSource {
  readonly loadLandscape: (id: string) => Promise<Landscape | undefined>;
}

interface DressSource {
  readonly subscribe: (listener: () => void) => () => void;
}

const UNSEEN_CHANGES = new Set<RoomChange['kind']>(['visit', 'rights', 'policies']);

export class RoomScene {
  readonly floorCarrier: FloorCarrier;
  readonly wallCarrier: WallCarrier;
  readonly companionCarrier: CompanionCarrier;
  readonly dressedFurniture: DressedFurniture;
  readonly tileMarks: TileMarks;
  readonly pointer: ScenePointer;
  readonly highlights = new Highlights();
  readonly #room: Room;
  readonly #onChange: () => void;
  readonly #furnishings: Furnishings;
  readonly #avatars: AvatarCast;
  readonly #light: RoomLight;
  readonly #dressers = new Dressers();
  readonly #arranger = new LayerArranger();
  readonly #shell: RoomShell;
  readonly #scenery: WindowScenery;
  #lamps: RoomLamps | undefined;
  #layers: readonly SceneLayer[] = [];
  #isStale = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#light = new RoomLight(room, () => this.#furnishings.backdrop);
    this.#onChange = onChange;
    this.#shell = new RoomShell(room, artSource, () => this.#refresh());
    this.tileMarks = new TileMarks(artSource.loadRareMarks, () => this.#refresh());
    this.#furnishings = new Furnishings({
      room,
      artSource,
      onChange: () => this.#refresh(),
      onBackdropChange: () => this.#light.lookAgain(),
      onWallChange: () => this.#scenery.lookAgain(),
    });
    this.dressedFurniture = new DressedFurniture({
      furnishings: this.#furnishings,
      dressers: this.#dressers,
      onChange: () => this.#refresh(),
    });
    this.floorCarrier = new FloorCarrier(room, this.#furnishings.floor);
    this.wallCarrier = new WallCarrier(room, this.#furnishings.wall);
    this.#scenery = new WindowScenery(room, {
      shell: this.#shell,
      loadLandscape: artSource.loadLandscape,
      onChange: () => this.#refresh(),
    });
    this.#avatars = new AvatarCast(room, artSource, onChange);
    this.companionCarrier = new CompanionCarrier({ room, cast: this.#avatars, onChange: () => this.#refresh() });
    this.pointer = new ScenePointer({ room, furnishings: this.#furnishings, shell: this.#shell, scene: this });
    room.subscribe((change) => this.#follow(change));
  }

  get furnitureFinder(): Pick<Furnishings, 'findPoint' | 'findTop' | 'findSprites'> {
    return this.#furnishings;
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
    return this.#lamps?.light;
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
      this.#lamps?.nextChangeAt ?? Number.POSITIVE_INFINITY,
    );
  }

  findOwnerAt(point: Point): SpriteOwner | undefined {
    return findSpriteOwner(this.#layers, point);
  }

  get avatars(): Pick<AvatarCast, 'findPoint' | 'measureHeight'> {
    return this.#avatars;
  }

  findFurnitureArt(furniture: FurnitureReference): FurnitureArt | undefined {
    return this.#furnishings.findArt(furniture);
  }

  addDresser(dresser: Dresser, source: DressSource): void {
    this.#dressers.add(dresser);
    const showDress = (): void => (dresser.canDressFurniture ? this.dressedFurniture.dressAgain() : this.#refresh());
    source.subscribe(showDress);
    showDress();
  }

  addLamps(lamps: RoomLamps): void {
    this.#lamps = lamps;
    lamps.subscribe(() => this.#refresh());
  }

  tryDecorations(decorations: Decorations | undefined): void {
    this.#shell.tryDecorations(decorations);
  }

  previewLight(preset: MoodLightPreset | undefined): void {
    this.#light.show(preset);
    this.#refresh();
  }

  findTurnedFurniture(furniture: FloorFurniture): FloorFurniture | undefined {
    const art = this.#furnishings.floor.findArt(furniture.id);
    return art && turnFurniture(furniture, art);
  }

  readonly markArea = (markedArea: MarkedArea | undefined): void => {
    this.#shell.markArea(markedArea);
  };

  update(now: number, budget: FrameBudget): DrawUrgency {
    const urgency = this.#furnishings.compose(now, budget);
    if (isHeldBack(urgency)) return urgency;
    const furnitureChange = this.#furnishings.update(now);
    if (this.#hasChanged(furnitureChange, now, budget)) this.#arrange(furnitureChange, now);
    const isResting = urgency === 'soon' && furnitureChange.hasNewFurniture && !budget.hasTimeLeft();
    return isResting ? 'later' : urgency;
  }

  #hasChanged({ redrawnFurniture }: FurnitureChange, now: number, { mostFirstPoses }: FrameBudget): boolean {
    return [
      this.#isStale,
      redrawnFurniture.length > 0,
      this.#avatars.update(now, mostFirstPoses),
      this.#light.update(now),
      this.#scenery.nextChangeAt <= now,
      this.#lamps !== undefined && this.#lamps.nextChangeAt <= now,
      this.#dressers.nextChangeAt <= now,
    ].includes(true);
  }

  #arrange(furnitureChange: FurnitureChange, now: number): void {
    this.#scenery.update(this.#furnishings.wall.placedFurniture, now);
    this.#lamps?.update({ furnitureChange, furnishings: this.#furnishings, avatars: this.#avatars.members }, now);
    this.dressedFurniture.update(furnitureChange, now);
    this.#layers = this.#arranger.arrange(this.#room, {
      surfaces: this.#light.illuminate(this.#shell.surfaces),
      windowViews: this.#scenery.windowViews,
      furniture: this.dressedFurniture.sorted,
      tileMarks: this.tileMarks.place(this.#room.floorPlan, this.#shell.patterns.tileCursor),
      avatars: this.#dressers.dressAvatars(this.#avatars.members),
    });
    this.#isStale = false;
  }

  #follow(change: RoomChange): void {
    if (change.kind === 'cleared') this.#layers = [];
    this.#shell.follow(change);
    this.#furnishings.follow(change);
    this.#avatars.follow(change);
    this.#light.follow(change);
    if (!UNSEEN_CHANGES.has(change.kind)) this.#refresh();
  }

  #refresh(): void {
    this.#isStale = true;
    this.#onChange();
  }
}
