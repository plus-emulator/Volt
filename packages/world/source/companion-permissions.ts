import type { Avatar } from './avatar.ts';
import { isRoomOwner } from './avatar-permissions.ts';
import type { CompanionReference } from './companions.ts';
import type { Player } from './player.ts';
import type { Room } from './room.ts';
import { findPetSpecies } from './pet-species.ts';

const CHANGE_ANY_BOT = 'bot.edit_any_override';
const PICK_UP_ANY_BOT = 'bot.place_any_override';

export interface CompanionPermissions {
  readonly canChange: boolean;
  readonly canPickUp: boolean;
  readonly canMove: boolean;
}

const canBeMoved = (companion: Avatar): boolean =>
  companion.kind === 'bot' || (companion.kind === 'pet' && findPetSpecies(companion) === 'plant');

const isOwnedBy = (player: Player, { owner }: Avatar): boolean =>
  owner !== undefined && owner.id === player.details?.id;

export const findCompanionPermissions = (room: Room, player: Player, target: Avatar): CompanionPermissions => {
  const isOwn = isOwnedBy(player, target);
  const canMove = !room.isPlayTest && (isOwn || room.canBuild) && canBeMoved(target);
  if (target.kind === 'pet') return { canChange: isOwn, canPickUp: isOwn || isRoomOwner(room), canMove };
  return {
    canChange: isOwn || player.permissions.has(CHANGE_ANY_BOT),
    canPickUp: isOwn || player.permissions.has(PICK_UP_ANY_BOT),
    canMove,
  };
};

export const canPlaceCompanion = (room: Room, kind: CompanionReference['kind']): boolean =>
  room.visit.phase === 'inside' && (kind === 'pet' || isRoomOwner(room));
