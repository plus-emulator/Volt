import type { Position, Room, RoomChange } from '@volt/world';
import { AvatarCast } from './avatar/avatar-cast.ts';
import type { FigureArt } from './avatar/figure-art.ts';
import { FurnitureDisplay, type FurnitureLook } from './furniture/furniture-display.ts';
import type { Sprite } from './sprite.ts';
import { buildSurfaces, type RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import type { SurfacePatterns } from './surfaces/surface-patterns.ts';

interface ArtSource {
  readonly loadFigureArt: (figure: string) => Promise<FigureArt | undefined>;
  readonly loadFurnitureLook: (typeId: number) => Promise<FurnitureLook | undefined>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

const DOORSTEP = 0.5;
const EMPTY_PATTERNS: SurfacePatterns = { floors: new Map(), walls: new Map() };

const sortByDepth = (sprites: readonly Sprite[]): readonly Sprite[] =>
  sprites.toSorted((first, second) => second.depth - first.depth);

export class RoomScene {
  readonly #room: Room;
  readonly #artSource: ArtSource;
  readonly #onChange: () => void;
  readonly #furniture: FurnitureDisplay;
  readonly #avatars: AvatarCast;
  #patterns = EMPTY_PATTERNS;
  #surfaces: RoomSurfaces | undefined;
  #layers: readonly SceneLayer[] = [];
  #isStale = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#artSource = artSource;
    this.#onChange = onChange;
    this.#furniture = new FurnitureDisplay(room, artSource.loadFurnitureLook, onChange);
    this.#avatars = new AvatarCast(room, artSource.loadFigureArt, onChange);
    room.subscribe((change) => this.#follow(change));
    void this.#loadPatterns();
  }

  get layers(): readonly SceneLayer[] {
    return this.#layers;
  }

  get nextChangeAt(): number {
    return Math.min(this.#furniture.nextChangeAt, this.#avatars.nextChangeAt);
  }

  update(now: number): void {
    const hasFurnitureChange = this.#furniture.update(now);
    const hasAvatarChange = this.#avatars.update(now);
    if (!this.#isStale && !hasFurnitureChange && !hasAvatarChange) return;
    this.#surfaces ??= buildSurfaces(this.#room, this.#patterns);
    this.#layers = this.#arrangeLayers(this.#surfaces);
    this.#isStale = false;
  }

  #follow(change: RoomChange): void {
    if (change.kind === 'cleared') {
      this.#furniture.clear();
      this.#avatars.clear();
    }
    if (change.kind === 'surfaces' || change.kind === 'cleared') this.#surfaces = undefined;
    if (change.kind === 'floorFurniture') void this.#furniture.follow(change.id);
    if (change.kind === 'avatar') this.#avatars.follow(change.roomIndex);
    if (change.kind === 'speech') this.#avatars.speak(change.speech);
    this.#isStale = true;
    this.#onChange();
  }

  async #loadPatterns(): Promise<void> {
    this.#patterns = await this.#artSource.loadSurfacePatterns();
    this.#surfaces = undefined;
    this.#isStale = true;
    this.#onChange();
  }

  #arrangeLayers({ doorway, interior }: RoomSurfaces): readonly SceneLayer[] {
    const doorwaySprites: Sprite[] = [];
    const interiorSprites = [...this.#furniture.sprites];
    for (const { position, sprites } of this.#avatars.actors) {
      (this.#isInDoorway(position) ? doorwaySprites : interiorSprites).push(...sprites);
    }
    return [
      { surfaces: doorway, sprites: sortByDepth(doorwaySprites) },
      { surfaces: interior, sprites: sortByDepth(interiorSprites) },
    ];
  }

  #isInDoorway({ x, y }: Position): boolean {
    const { appearance, entryTile } = this.#room;
    return !appearance.hasHiddenWalls && entryTile?.y === Math.round(y) && x < entryTile.x + DOORSTEP;
  }
}
