import type { RoomReputation } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const ROOM_REPUTATION_PACKET_APPLIERS: PacketAppliers<RoomReputation> = {
  roomRated: (reputation, { canRate, rating }) => reputation.rate(rating, canRate),
  roomDescribed: (reputation, { isStaffPick }) => reputation.markStaffPick(isStaffPick),
};

export const applyRoomReputationPacket = <Kind extends keyof PacketByKind>(
  reputation: RoomReputation,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ROOM_REPUTATION_PACKET_APPLIERS[kind]?.(reputation, packet, performance.now());
