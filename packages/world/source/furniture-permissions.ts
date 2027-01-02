import { canManageRoom, isRoomOwner } from './avatar-permissions.ts';
import type { FloorFurniture } from './furniture.ts';
import type { Player } from './player.ts';
import type { Room } from './room.ts';

export const DONATE_TO_SELF = 'catalog.self_donation';
const ACT_AS_ANY_OWNER = 'room.owner.any';
const CHANGE_BILLBOARDS = 'room.item_save_branding_items';

export interface FurniturePermissions {
  readonly canMove: boolean;
  readonly canUse: boolean;
  readonly canCollect: boolean;
  readonly canSendBack: boolean;
  readonly canSeeId: boolean;
  readonly canChangeBillboard: boolean;
}

export const canPlaceFurniture = (room: Room): boolean => room.canBuild || (room.ownSpace.isRented && !room.isPlayTest);

const canUse = (room: Room, { damage, usableBy }: Pick<FloorFurniture, 'damage' | 'usableBy'>): boolean =>
  damage !== undefined || usableBy === 'everyone' || (usableBy === 'rightsHolders' && room.canBuild);

export const findFurniturePermissions = (
  room: Room,
  player: Player,
  furniture: Pick<FloorFurniture, 'damage' | 'ownerId' | 'usableBy'>,
): FurniturePermissions => {
  const isStaff = player.permissions.has(ACT_AS_ANY_OWNER);
  const isOwn = furniture.ownerId === player.details?.id;
  const canCollect = isStaff || isOwn;
  return {
    canMove: room.canBuild || (isOwn && canPlaceFurniture(room)),
    canUse: canUse(room, furniture),
    canCollect,
    canSendBack: !canCollect && canManageRoom(room),
    canSeeId: isStaff,
    canChangeBillboard: isRoomOwner(room) && player.permissions.has(CHANGE_BILLBOARDS),
  };
};
