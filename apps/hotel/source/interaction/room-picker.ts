import type { AreaGesture, MarkedArea, RoomPicking } from '@volt/interface';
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

const hasTaken = <Target>(pickers: Pickers<Pick<Target>>, target: Target): boolean => {
  const pick = pickers.newest;
  pick?.(target);
  return pick !== undefined;
};

export interface AreaDrag {
  readonly extend: (point: Point) => void;
  readonly finish: () => void;
  readonly cancel: () => void;
}

export class RoomPicker implements RoomPicking {
  readonly highlight: RoomPicking['highlight'];
  readonly #room: Room;
  readonly #scene: RoomScene;
  #shownArea: MarkedArea | undefined;
  readonly #furniturePickers = new Pickers<Pick<FurnitureReference>>();
  readonly #avatarPickers = new Pickers<Pick<number>>();
  readonly #tilePickers = new Pickers<Pick<Tile>>();
  readonly #areaPickers = new Pickers<AreaPicker>();
  readonly pickFurniture = this.#furniturePickers.add;
  readonly pickAvatar = this.#avatarPickers.add;
  readonly pickTile = this.#tilePickers.add;

  constructor(room: Room, scene: RoomScene) {
    this.#room = room;
    this.#scene = scene;
    this.highlight = scene.highlights.show;
  }

  get isMarkingArea(): boolean {
    return this.#shownArea !== undefined;
  }

  readonly showArea: RoomPicking['showArea'] = (markedArea) => {
    this.#shownArea = markedArea;
    this.#scene.dressedFurniture.fade(markedArea !== undefined);
    this.#scene.markArea(markedArea);
  };

  readonly pickArea: RoomPicking['pickArea'] = (pick, gesture) => this.#areaPickers.add({ pick, gesture });

  hasPicked({ id, kind }: FurnitureReference): boolean {
    return hasTaken(this.#furniturePickers, { id, kind });
  }

  hasPickedAvatar(roomIndex: number): boolean {
    return hasTaken(this.#avatarPickers, roomIndex);
  }

  hasPickedTile(tile: Tile): boolean {
    return hasTaken(this.#tilePickers, tile);
  }

  startArea(point: Point, hasShift: boolean): AreaDrag | undefined {
    const picker = this.#areaPickers.newest;
    if (!picker || (picker.gesture === 'shiftDrag' && !hasShift)) return undefined;
    const start = findTile(point, this.#room.floorPlan);
    if (!start) return undefined;
    const tone = this.#shownArea?.tone ?? 'brighten';
    const restore = (): void => this.#scene.markArea(this.#shownArea);
    let area = spanTiles(start, start);
    this.#scene.markArea({ area, tone });
    return {
      extend: (end) => {
        const tile = findTile(end, this.#room.floorPlan);
        if (tile) area = spanTiles(start, tile);
        this.#scene.markArea({ area, tone });
      },
      finish: () => {
        restore();
        picker.pick(area);
      },
      cancel: restore,
    };
  }
}
