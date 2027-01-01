import type { Room, Tile } from '@volt/world';
import { findTile } from './find-tile.ts';
import type { Furnishings } from './furniture/furnishings.ts';
import { isOnRoom } from './is-on-room.ts';
import type { Point } from './projection.ts';
import type { RoomScene } from './room-scene.ts';
import type { SpriteOwner } from './sprite.ts';
import type { RoomShell } from './surfaces/room-shell.ts';

type WalkTileFinder = (point: Point, owner: SpriteOwner | undefined) => Tile | undefined;

interface PointerOptions {
  readonly room: Room;
  readonly furnishings: Furnishings;
  readonly shell: RoomShell;
  readonly scene: RoomScene;
}

export class ScenePointer {
  readonly #options: PointerOptions;
  #point: Point | undefined;
  #pointedOwner: SpriteOwner | undefined;

  constructor(options: PointerOptions) {
    this.#options = options;
  }

  get pointedOwner(): SpriteOwner | undefined {
    return this.#pointedOwner;
  }

  get isOnRoom(): boolean {
    return this.#point !== undefined && isOnRoom(this.#point, this.#options.room);
  }

  readonly findWalkTile: WalkTileFinder = (point, owner) => {
    return this.#findSeatTile(point, owner) ?? findTile(point, this.#options.room.floorPlan);
  };

  pointAt(point: Point | undefined, findMarkedTile = this.findWalkTile): void {
    const { room, scene, shell } = this.#options;
    this.#point = point;
    const tile = point && findTile(point, room.stackingMap);
    const freePoint = this.#isCarrying ? undefined : point;
    this.#pointedOwner = freePoint && scene.findOwnerAt(freePoint);
    const walkPoint = shell.hasMarkedArea ? undefined : freePoint;
    scene.tileMarks.pointAt(
      walkPoint && findMarkedTile(walkPoint, this.#pointedOwner),
      walkPoint && this.#findSeatHeight(walkPoint),
    );
    scene.floorCarrier.pointAt(tile);
    scene.companionCarrier.pointAt(tile);
    scene.wallCarrier.pointAt(point);
  }

  get #isCarrying(): boolean {
    const { companionCarrier, floorCarrier, wallCarrier } = this.#options.scene;
    return floorCarrier.carriedId !== undefined || wallCarrier.carriedId !== undefined || companionCarrier.isCarrying;
  }

  #findSeatTile(point: Point, owner: SpriteOwner | undefined): Tile | undefined {
    return owner?.kind === 'floor' ? this.#options.furnishings.floor.findSeatTile(owner.id, point) : undefined;
  }

  #findSeatHeight(point: Point): number | undefined {
    const isOverSeat = this.#findSeatTile(point, this.#pointedOwner) !== undefined;
    return isOverSeat ? this.#options.furnishings.findSeatHeight(this.#pointedOwner) : undefined;
  }
}
