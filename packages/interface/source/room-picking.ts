import type { FurnitureReference, TileArea } from '@volt/world';

export type HighlightColor = 'green' | 'blue' | 'purple';

export interface RoomPicking {
  readonly highlight: (furniture: readonly FurnitureReference[], color: HighlightColor) => () => void;
  readonly pickFurniture: (onPick: (furniture: FurnitureReference) => void) => () => void;
  readonly pickArea: (onPick: (area: TileArea) => void) => () => void;
}
