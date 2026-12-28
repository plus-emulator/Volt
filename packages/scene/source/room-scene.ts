import type { Position, Room, RoomChange, Tile } from '@volt/world';
import { AvatarCast } from './avatar/avatar-cast.ts';
import type { FigureArt } from './avatar/figure-art.ts';
import { FurnitureDisplay, type FurnitureLook } from './furniture/furniture-display.ts';
import { findSpriteOwner, type OpacityTest } from './find-sprite-owner.ts';
import { type Point, projectPosition } from './projection.ts';
import type { Sprite, SpriteOwner } from './sprite.ts';
import { buildSurfaces, type RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { SceneLayer } from './surfaces/surface.ts';
import type { SurfacePatterns } from './surfaces/surface-patterns.ts';
import { placeTileCursor } from './surfaces/tile-cursor.ts';

interface ArtSource {
  readonly isOpaque: OpacityTest;
  readonly loadFigureArt: (figure: string) => Promise<FigureArt | undefined>;
  readonly loadFurnitureLook: (typeId: number) => Promise<FurnitureLook | undefined>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

const DOORSTEP = 0.5;
const EMPTY_PATTERNS: SurfacePatterns = { floors: new Map(), walls: new Map(), tileCursor: undefined };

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
  #pointedTile: Tile | undefined;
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

  findOwnerAt(point: Point): SpriteOwner | undefined {
    return findSpriteOwner(this.#layers.at(-1)?.sprites ?? [], point, this.#artSource.isOpaque);
  }

  findAvatarPoint(roomIndex: number): Point | undefined {
    const position = this.#avatars.locate(roomIndex);
    return position && projectPosition(position);
  }

  findSeatTile(furnitureId: number, point: Point): Tile | undefined {
    return this.#furniture.findSeatTile(furnitureId, point);
  }

  pointAt(tile: Tile | undefined): void {
    if (tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y) return;
    this.#pointedTile = tile;
    this.#refresh();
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
    this.#refresh();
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

  #arrangeLayers({ doorway, interior }: RoomSurfaces): readonly SceneLayer[] {
    const doorwaySprites: Sprite[] = [];
    const interiorSprites = [...this.#furniture.sprites, ...this.#placeCursor()];
    for (const { position, sprites } of this.#avatars.actors) {
      (this.#isInDoorway(position) ? doorwaySprites : interiorSprites).push(...sprites);
    }
    return [
      { surfaces: doorway, sprites: sortByDepth(doorwaySprites) },
      { surfaces: interior, sprites: sortByDepth(interiorSprites) },
    ];
  }

  #placeCursor(): readonly Sprite[] {
    const { tileCursor } = this.#patterns;
    if (!tileCursor || !this.#pointedTile) return [];
    const { x, y } = this.#pointedTile;
    return [placeTileCursor({ x, y, z: this.#room.floorPlan.heightAt(x, y) ?? 0 }, tileCursor)];
  }

  #isInDoorway({ x, y }: Position): boolean {
    const { appearance, entryTile } = this.#room;
    return !appearance.hasHiddenWalls && entryTile?.y === Math.round(y) && x < entryTile.x + DOORSTEP;
  }
}
