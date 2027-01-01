import type { FurnitureReference, HolderReference, Tile, TileArea } from '@volt/world';

export const HIGHLIGHT_LOOKS = [
  'picked',
  'firstPicks',
  'secondPicks',
  'opened',
  'marked',
  'chosen',
  'pointed',
  'pointedPlayer',
] as const;

export type HighlightLook = (typeof HIGHLIGHT_LOOKS)[number];

export type AreaGesture = 'drag' | 'shiftDrag';

export type AreaTone = 'brighten' | 'darken';

export interface MarkedArea {
  readonly area: TileArea | undefined;
  readonly tone: AreaTone;
}

export interface RoomPicking {
  readonly highlight: (holders: readonly HolderReference[], look: HighlightLook) => () => void;
  readonly pickFurniture: (onPick: (furniture: FurnitureReference) => void) => () => void;
  readonly pickAvatar: (onPick: (roomIndex: number) => void) => () => void;
  readonly pickTile: (onPick: (tile: Tile) => void) => () => void;
  readonly pickArea: (onPick: (area: TileArea) => void, gesture: AreaGesture) => () => void;
  readonly showArea: (markedArea: MarkedArea | undefined) => void;
}
