import type { Room } from './room.ts';
import type { RoomChange } from './room-change.ts';

export const hasLostFurniture = (room: Room, change: RoomChange, furnitureId: number | undefined): boolean =>
  change.kind === 'cleared' ||
  (change.kind === 'furniture' && change.furniture.id === furnitureId && !room.findFurniture(change.furniture));
