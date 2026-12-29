import type { AreaGesture, RoomPicking } from '@volt/interface';
import { findTile, type Point, type RoomScene } from '@volt/scene';
import { type FurnitureReference, type Room, spanTiles, type Tile, type TileArea } from '@volt/world';

type Pick<Target> = (target: Target) => void;

interface AreaPicker {
  readonly pick: Pick<TileArea>;
  readonly gesture: AreaGesture;
}

class Pickers<Picker> {
  readonly #pickers = new Map<symbol, Picker>();

  get newest(): Picker | undefined {
    return [...this.#pickers.values()].at(-1);
  }

  readonly add = (picker: Picker): (() => void) => {
    const key = Symbol('picker');
    this.#pickers.set(key, picker);
    return () => this.#pickers.delete(key);
  };
}

export interface AreaDrag {
  readonly extend: (point: Point) => void;
  readonly finish: () => void;
  readonly cancel: () => void;
}

export class RoomPicker implements RoomPicking {
  readonly highlight: RoomPicking['highlight'];
  readonly showArea: RoomPicking['showArea'];
  readonly #room: Room;
  readonly #furniturePickers = new Pickers<Pick<FurnitureReference>>();
  readonly #avatarPickers = new Pickers<Pick<number>>();
  readonly #tilePickers = new Pickers<Pick<Tile>>();
  readonly #areaPickers = new Pickers<AreaPicker>();
  readonly pickFurniture = this.#furniturePickers.add;
  readonly pickAvatar = this.#avatarPickers.add;
  readonly pickTile = this.#tilePickers.add;

  constructor(room: Room, scene: RoomScene) {
    this.#room = room;
    this.highlight = scene.highlights.show;
    this.showArea = (area) => scene.tileMarks.markArea(area);
  }

  readonly pickArea: RoomPicking['pickArea'] = (pick, gesture) => this.#areaPickers.add({ pick, gesture });

  hasPicked({ id, kind }: FurnitureReference): boolean {
    const pick = this.#furniturePickers.newest;
    pick?.({ id, kind });
    return pick !== undefined;
  }

  hasPickedAvatar(roomIndex: number): boolean {
    const pick = this.#avatarPickers.newest;
    pick?.(roomIndex);
    return pick !== undefined;
  }

  hasPickedTile(tile: Tile): boolean {
    const pick = this.#tilePickers.newest;
    pick?.(tile);
    return pick !== undefined;
  }

  startArea(point: Point, hasShift: boolean): AreaDrag | undefined {
    const picker = this.#areaPickers.newest;
    if (!picker || (picker.gesture === 'shiftDrag' && !hasShift)) return undefined;
    const start = findTile(point, this.#room.floorPlan);
    if (!start) return undefined;
    let area = spanTiles(start, start);
    this.showArea(area);
    return {
      extend: (end) => {
        const tile = findTile(end, this.#room.floorPlan);
        if (tile) area = spanTiles(start, tile);
        this.showArea(area);
      },
      finish: () => {
        this.showArea(undefined);
        picker.pick(area);
      },
      cancel: () => this.showArea(undefined),
    };
  }
}
