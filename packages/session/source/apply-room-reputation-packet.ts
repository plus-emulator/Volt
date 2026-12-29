import type { Room, RoomReputation } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export interface ReputationWorld {
  readonly room: Room;
  readonly roomReputation: RoomReputation;
}

export const applyRoomReputationPacket = createApplier<ReputationWorld>({
  roomRated: ({ roomReputation }, { canRate, rating }) => roomReputation.rate(rating, canRate),
  roomDescribed: ({ room, roomReputation }, { isStaffPick, room: described }) => {
    if (described.id === room.visit.roomId) roomReputation.markStaffPick(isStaffPick);
  },
});
