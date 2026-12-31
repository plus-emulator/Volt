import { canManageRoom, type Room, type Warehouse } from '@volt/world';

export type PlacementRefusal = 'outside' | 'refused' | 'full';

export const findRoomRefusal = (room: Room): PlacementRefusal | undefined => {
  if (room.visit.phase !== 'inside') return 'outside';
  return canManageRoom(room) ? undefined : 'refused';
};

export const isFull = ({ limit, placedCount }: Warehouse): boolean => placedCount >= limit;
