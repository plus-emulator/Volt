export {
  type Avatar,
  type AvatarPlacement,
  isStepFinished,
  locateAvatar,
  type Position,
  type Posture,
} from './avatar.ts';
export type { FloorPlan, Tile } from './floor-plan.ts';
export type { FloorFurniture, FurnitureReference, WallFurniture, WallSpot } from './furniture.ts';
export { findStackKey, Inventory, type OwnedFurniture } from './inventory.ts';
export { Room, type RoomAppearance, type RoomChange, type Speech } from './room.ts';
export { StackingMap } from './stacking-map.ts';
