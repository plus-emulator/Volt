import type { FloorFurniture, Room, RoomChange } from '@volt/world';
import { composeFurniture, readAnimationNumber } from './compose-furniture.ts';
import { buildFloorSurfaces, buildTile } from './floor-surfaces.ts';
import { FRAME_MILLISECONDS, findNextChange } from './furniture-animation.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { Sprite } from './sprite.ts';
import { measureThickness, type SceneLayer } from './surface.ts';
import { PLAIN_PATTERN, type SurfacePatterns } from './surface-patterns.ts';
import { buildWallSurfaces } from './wall-surfaces.ts';

export interface FurnitureLook {
  readonly art: FurnitureArt;
  readonly colorNumber: number;
}

interface ArtSource {
  readonly loadFurnitureLook: (typeId: number) => Promise<FurnitureLook | undefined>;
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

interface PlacedFurniture {
  readonly furniture: FloorFurniture;
  readonly look: FurnitureLook;
  readonly animationStartedAt: number | undefined;
  readonly sprites: readonly Sprite[];
  readonly nextChangeAt: number;
}

const ROUNDING_TOLERANCE = 1e-6;
const EMPTY_LAYER: SceneLayer = { surfaces: [], sprites: [] };
const EMPTY_PATTERNS: SurfacePatterns = { floors: new Map(), walls: new Map() };

export class RoomScene {
  readonly #room: Room;
  readonly #artSource: ArtSource;
  readonly #onChange: () => void;
  readonly #placedFurniture = new Map<number, PlacedFurniture>();
  #patterns = EMPTY_PATTERNS;
  #doorway: SceneLayer = EMPTY_LAYER;
  #interior: SceneLayer = EMPTY_LAYER;
  #layers: readonly SceneLayer[] = [];
  #hasStaleSprites = false;
  #hasStaleSurfaces = false;

  constructor(room: Room, artSource: ArtSource, onChange: () => void) {
    this.#room = room;
    this.#artSource = artSource;
    this.#onChange = onChange;
    room.subscribe((change) => this.#follow(change));
    void this.#loadPatterns();
  }

  get layers(): readonly SceneLayer[] {
    return this.#layers;
  }

  get nextChangeAt(): number {
    return Math.min(
      Number.POSITIVE_INFINITY,
      ...this.#placedFurniture.values().map(({ nextChangeAt }) => nextChangeAt),
    );
  }

  update(now: number): void {
    for (const [id, placed] of this.#placedFurniture) {
      if (placed.nextChangeAt <= now) this.#placedFurniture.set(id, this.#compose(placed, now));
    }
    if (!this.#hasStaleSurfaces && !this.#hasStaleSprites) return;
    if (this.#hasStaleSurfaces) this.#rebuildSurfaces();
    if (this.#hasStaleSprites) this.#sortSprites();
    this.#layers = [this.#doorway, this.#interior];
  }

  #follow(change: RoomChange): void {
    if (change.kind === 'cleared') this.#placedFurniture.clear();
    if (change.kind === 'floorFurniture') void this.#followFurniture(change.id);
    if (change.kind === 'surfaces' || change.kind === 'cleared') this.#hasStaleSurfaces = true;
    this.#hasStaleSprites = true;
    this.#onChange();
  }

  async #followFurniture(id: number): Promise<void> {
    const requested = this.#room.floorFurniture.get(id);
    if (!requested) {
      this.#placedFurniture.delete(id);
      return;
    }
    const look = await this.#artSource.loadFurnitureLook(requested.typeId);
    const furniture = this.#room.floorFurniture.get(id);
    if (look && furniture?.typeId === requested.typeId) this.#place(furniture, look);
  }

  #place(furniture: FloorFurniture, look: FurnitureLook): void {
    const previous = this.#placedFurniture.get(furniture.id);
    const isSameState = previous?.furniture.state === furniture.state;
    this.#placedFurniture.set(furniture.id, {
      furniture,
      look,
      animationStartedAt: isSameState ? previous.animationStartedAt : undefined,
      sprites: [],
      nextChangeAt: 0,
    });
    this.#onChange();
  }

  #compose({ animationStartedAt, furniture, look }: PlacedFurniture, now: number): PlacedFurniture {
    const startedAt = animationStartedAt ?? now;
    const elapsedFrames = Math.floor((now - startedAt) / FRAME_MILLISECONDS + ROUNDING_TOLERANCE);
    const animation = look.art.animations.get(readAnimationNumber(furniture.state));
    this.#hasStaleSprites = true;
    return {
      furniture,
      look,
      animationStartedAt: startedAt,
      sprites: composeFurniture({ furniture, ...look, elapsedFrames }),
      nextChangeAt: startedAt + findNextChange(animation, elapsedFrames) * FRAME_MILLISECONDS,
    };
  }

  async #loadPatterns(): Promise<void> {
    this.#patterns = await this.#artSource.loadSurfacePatterns();
    this.#hasStaleSurfaces = true;
    this.#onChange();
  }

  #rebuildSurfaces(): void {
    const { appearance, entryTile, floorPlan } = this.#room;
    const floorPattern = this.#patterns.floors.get(appearance.floor) ?? PLAIN_PATTERN;
    const floorThickness = measureThickness(appearance.floorThickness);
    const wallStyle = {
      pattern: this.#patterns.walls.get(appearance.wallpaper) ?? PLAIN_PATTERN,
      thickness: measureThickness(appearance.wallThickness),
      floorThickness,
      entryTile,
    };
    const entryHeight = entryTile && floorPlan.heightAt(entryTile.x, entryTile.y);
    const doorwaySurfaces =
      entryTile && entryHeight !== undefined ? [buildTile(entryTile, entryHeight, floorPattern)] : [];
    const interiorFloor = entryTile ? floorPlan.withoutTile(entryTile) : floorPlan;
    this.#doorway = { ...this.#doorway, surfaces: doorwaySurfaces };
    this.#interior = {
      ...this.#interior,
      surfaces: [
        ...(appearance.hasHiddenWalls ? [] : buildWallSurfaces(interiorFloor, wallStyle)),
        ...buildFloorSurfaces(interiorFloor, floorPattern, floorThickness),
      ],
    };
    this.#hasStaleSurfaces = false;
  }

  #sortSprites(): void {
    const sprites = [...this.#placedFurniture.values()]
      .flatMap(({ sprites: furnitureSprites }) => furnitureSprites)
      .toSorted((first, second) => second.depth - first.depth);
    this.#interior = { ...this.#interior, sprites };
    this.#hasStaleSprites = false;
  }
}
