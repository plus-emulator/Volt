import type { FurnitureReference, Tile, TileArea } from '@volt/world';

export type HighlightColor = 'green' | 'blue' | 'purple';

export type AreaGesture = 'drag' | 'shiftDrag';

export interface RoomPicking {
  readonly highlight: (furniture: readonly FurnitureReference[], color: HighlightColor) => () => void;
  readonly pickFurniture: (onPick: (furniture: FurnitureReference) => void) => () => void;
  readonly pickAvatar: (onPick: (roomIndex: number) => void) => () => void;
  readonly pickTile: (onPick: (tile: Tile) => void) => () => void;
  readonly pickArea: (onPick: (area: TileArea) => void, gesture: AreaGesture) => () => void;
  readonly showArea: (area: TileArea | undefined) => void;
}
