import type { Room, RoomReputation } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export interface ReputationWorld {
  readonly room: Room;
  readonly roomReputation: RoomReputation;
}

const ROOM_REPUTATION_PACKET_APPLIERS: PacketAppliers<ReputationWorld> = {
  roomRated: ({ roomReputation }, { canRate, rating }) => roomReputation.rate(rating, canRate),
  roomDescribed: ({ room, roomReputation }, { isStaffPick, room: described }) => {
    if (described.id === room.visit.roomId) roomReputation.markStaffPick(isStaffPick);
  },
};

export const applyRoomReputationPacket = <Kind extends keyof PacketByKind>(
  world: ReputationWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ROOM_REPUTATION_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
