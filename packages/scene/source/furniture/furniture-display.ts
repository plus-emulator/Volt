import type { FloorFurniture, Posture, Room, Tile } from '@volt/world';
import type { Point } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import { composeFurniture, readAnimationNumber } from './compose-furniture.ts';
import { findSeatTile } from './find-seat-tile.ts';
import { FRAME_MILLISECONDS, findNextChange } from './furniture-animation.ts';
import type { FurnitureArt } from './furniture-art.ts';

export interface FurnitureLook {
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
}

interface PlacedFurniture {
  readonly furniture: FloorFurniture;
  readonly look: FurnitureLook;
  readonly animationStartedAt: number | undefined;
  readonly sprites: readonly Sprite[];
  readonly nextChangeAt: number;
}

type FurnitureLookLoader = (typeId: number) => Promise<FurnitureLook | undefined>;

const ROUNDING_TOLERANCE = 1e-6;

export class FurnitureDisplay {
  readonly #room: Room;
  readonly #loadLook: FurnitureLookLoader;
  readonly #onChange: () => void;
  readonly #placedFurniture = new Map<number, PlacedFurniture>();

  constructor(room: Room, loadLook: FurnitureLookLoader, onChange: () => void) {
    this.#room = room;
    this.#loadLook = loadLook;
    this.#onChange = onChange;
  }

  get sprites(): IteratorObject<Sprite> {
    return this.#placedFurniture.values().flatMap(({ sprites }) => sprites);
  }

  get nextChangeAt(): number {
    return this.#placedFurniture
      .values()
      .reduce((earliest, { nextChangeAt }) => Math.min(earliest, nextChangeAt), Number.POSITIVE_INFINITY);
  }

  clear(): void {
    this.#placedFurniture.clear();
  }

  async follow(id: number): Promise<void> {
    const requested = this.#room.floorFurniture.get(id);
    if (!requested) {
      this.#placedFurniture.delete(id);
      return;
    }
    const look = await this.#loadLook(requested.typeId);
    const furniture = this.#room.floorFurniture.get(id);
    if (look && furniture?.typeId === requested.typeId) this.#place(furniture, look);
  }

  findSeatTile(id: number, point: Point): Tile | undefined {
    const placed = this.#placedFurniture.get(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return findSeatTile(placed.furniture, { size: art.size, posture }, point);
  }

  update(now: number): boolean {
    let hasChanged = false;
    for (const [id, placed] of this.#placedFurniture) {
      if (placed.nextChangeAt > now) continue;
      this.#placedFurniture.set(id, this.#compose(placed, now));
      hasChanged = true;
    }
    return hasChanged;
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
    return {
      furniture,
      look,
      animationStartedAt: startedAt,
      sprites: composeFurniture({ furniture, ...look, elapsedFrames }),
      nextChangeAt: startedAt + findNextChange(animation, elapsedFrames) * FRAME_MILLISECONDS,
    };
  }
}
