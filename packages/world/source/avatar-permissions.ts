import type { Avatar } from './avatar.ts';
import type { Room } from './room.ts';

const RIGHTS_HOLDER = 1;
const GROUP_MEMBER = 2;
const GROUP_ADMINISTRATOR = 3;
const ROOM_OWNER = 4;

export interface AvatarPermissions {
  readonly canTrade: boolean;
  readonly canKick: boolean;
  readonly canMute: boolean;
  readonly canBan: boolean;
  readonly canGiveRights: boolean;
  readonly canRemoveRights: boolean;
}

type RoomRules = Pick<Room, 'policies' | 'rightsLevel'>;

export const isRoomOwner = ({ rightsLevel }: Pick<Room, 'rightsLevel'>): boolean => rightsLevel >= ROOM_OWNER;

export const isRightsHolder = ({ rightsLevel }: Pick<Room, 'rightsLevel'>): boolean => rightsLevel >= RIGHTS_HOLDER;

export const hasGivenRights = ({ rightsLevel }: Pick<Room, 'rightsLevel'>): boolean => rightsLevel === RIGHTS_HOLDER;

export const canManageRoom = ({ rightsLevel }: Pick<Room, 'rightsLevel'>): boolean =>
  rightsLevel >= GROUP_ADMINISTRATOR;

const hasPower = ({ policies, rightsLevel }: RoomRules, policy: 'owner' | 'rightsHolders'): boolean => {
  if (isRoomOwner({ rightsLevel })) return true;
  const hasRights = hasGivenRights({ rightsLevel }) || rightsLevel >= GROUP_ADMINISTRATOR;
  return hasRights && (policies.group !== undefined || policy === 'rightsHolders');
};

export const canPlaceOffers = ({ policies, rightsLevel }: RoomRules): boolean =>
  isRoomOwner({ rightsLevel }) || (policies.group !== undefined && rightsLevel >= GROUP_MEMBER);

export const canInviteToRoomGroup = ({ policies, rightsLevel }: RoomRules, { isRoomGroupMember }: Avatar): boolean =>
  policies.group !== undefined && !isRoomGroupMember && rightsLevel >= GROUP_ADMINISTRATOR;

export const canUseChooser = ({ policies, rightsLevel }: RoomRules): boolean =>
  !policies.isChooserBlocked || isRightsHolder({ rightsLevel });

const canTrade = (room: RoomRules): boolean =>
  room.policies.trade === 'everyone' || (room.policies.trade === 'owner' && isRoomOwner(room));

const canKick = (room: RoomRules): boolean =>
  room.policies.kick === 'everyone'
    ? hasPower(room, 'rightsHolders') || !room.policies.group
    : hasPower(room, room.policies.kick);

export const findAvatarPermissions = (room: RoomRules, target: Avatar): AvatarPermissions => {
  const isProtected = isRoomOwner(target);
  return {
    canTrade: canTrade(room),
    canKick: !isProtected && canKick(room),
    canMute: !isProtected && hasPower(room, room.policies.mute),
    canBan: !isProtected && hasPower(room, room.policies.ban),
    canGiveRights: !isProtected && isRoomOwner(room) && target.rightsLevel !== RIGHTS_HOLDER,
    canRemoveRights: isRoomOwner(room) && target.rightsLevel === RIGHTS_HOLDER,
  };
};
