import type { RoomPicking } from '@volt/interface';
import { findTile, type Point, type RoomScene } from '@volt/scene';
import { type FurnitureReference, type Room, spanTiles, type TileArea } from '@volt/world';

type Pick<Target> = (target: Target) => void;

class Pickers<Target> {
  readonly #picks = new Map<symbol, Pick<Target>>();

  get newest(): Pick<Target> | undefined {
    return [...this.#picks.values()].at(-1);
  }

  readonly add = (pick: Pick<Target>): (() => void) => {
    const key = Symbol('pick');
    this.#picks.set(key, pick);
    return () => this.#picks.delete(key);
  };
}

export interface AreaDrag {
  readonly extend: (point: Point) => void;
  readonly finish: () => void;
  readonly cancel: () => void;
}

export class RoomPicker implements RoomPicking {
  readonly highlight: RoomPicking['highlight'];
  readonly #room: Room;
  readonly #scene: RoomScene;
  readonly #furniturePickers = new Pickers<FurnitureReference>();
  readonly #areaPickers = new Pickers<TileArea>();
  readonly pickFurniture = this.#furniturePickers.add;
  readonly pickArea = this.#areaPickers.add;

  constructor(room: Room, scene: RoomScene) {
    this.#room = room;
    this.#scene = scene;
    this.highlight = scene.highlights.show;
  }

  hasPicked({ id, kind }: FurnitureReference): boolean {
    const pick = this.#furniturePickers.newest;
    pick?.({ id, kind });
    return pick !== undefined;
  }

  startArea(point: Point): AreaDrag | undefined {
    const pick = this.#areaPickers.newest;
    const start = pick && findTile(point, this.#room.floorPlan);
    if (!start) return undefined;
    let area = spanTiles(start, start);
    this.#scene.tileMarks.markArea(area);
    return {
      extend: (end) => {
        const tile = findTile(end, this.#room.floorPlan);
        if (tile) area = spanTiles(start, tile);
        this.#scene.tileMarks.markArea(area);
      },
      finish: () => {
        this.#scene.tileMarks.markArea(undefined);
        pick(area);
      },
      cancel: () => this.#scene.tileMarks.markArea(undefined),
    };
  }
}
