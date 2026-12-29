import type { Avatar } from './avatar.ts';
import { isRoomOwner } from './avatar-permissions.ts';
import type { CompanionReference } from './companions.ts';
import type { Player } from './player.ts';
import type { Room } from './room.ts';

const CHANGE_ANY_BOT = 'bot.edit_any_override';
const PICK_UP_ANY_BOT = 'bot.place_any_override';

export interface CompanionPermissions {
  readonly canChange: boolean;
  readonly canPickUp: boolean;
}

export const findCompanionPermissions = (room: Room, player: Player, target: Avatar): CompanionPermissions => {
  const isOwn = target.owner?.id === player.details?.id;
  if (target.kind === 'pet') return { canChange: isOwn, canPickUp: isOwn || isRoomOwner(room) };
  return {
    canChange: isOwn || player.permissions.has(CHANGE_ANY_BOT),
    canPickUp: isOwn || player.permissions.has(PICK_UP_ANY_BOT),
  };
};

export const canPlaceCompanion = (room: Room, kind: CompanionReference['kind']): boolean =>
  room.visit.phase === 'inside' && (kind === 'pet' || isRoomOwner(room));
