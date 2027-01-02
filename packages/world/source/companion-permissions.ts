import type { Avatar } from './avatar.ts';
import { isRoomOwner } from './avatar-permissions.ts';
import { hasBotSkill } from './bot-menu.ts';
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

const NO_PERMISSIONS: CompanionPermissions = { canChange: false, canPickUp: false, canMove: false };

const isPlant = (pet: Avatar): boolean => pet.kind === 'pet' && findPetSpecies(pet) === 'plant';

const isOwnedBy = (player: Player, { owner }: Avatar): boolean =>
  owner !== undefined && owner.id === player.details?.id;

const findBotPermissions = (room: Room, player: Player, bot: Avatar): CompanionPermissions => {
  if (hasBotSkill(bot.botMenu, 'noPickUp')) return NO_PERMISSIONS;
  const isOwn = isOwnedBy(player, bot);
  return {
    canChange: isOwn || player.permissions.has(CHANGE_ANY_BOT),
    canPickUp: isOwn || player.permissions.has(PICK_UP_ANY_BOT),
    canMove: !room.isPlayTest && (isOwn || room.canBuild),
  };
};

export const findCompanionPermissions = (room: Room, player: Player, target: Avatar): CompanionPermissions => {
  if (target.kind === 'bot') return findBotPermissions(room, player, target);
  const isOwn = isOwnedBy(player, target);
  const canMove = !room.isPlayTest && (isOwn || room.canBuild) && isPlant(target);
  return { canChange: isOwn, canPickUp: isOwn || isRoomOwner(room), canMove };
};

export const canPlaceCompanion = (room: Room, kind: CompanionReference['kind']): boolean =>
  room.visit.phase === 'inside' && (kind === 'pet' || isRoomOwner(room));
