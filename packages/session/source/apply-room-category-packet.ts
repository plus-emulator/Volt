import type { Ownership, Room } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface OwnedRoom {
  readonly ownership: Ownership;
  readonly room: Room;
}

export const applyRoomCategoryPacket = createPanelApplier<OwnedRoom>({
  roomCategoryWanted: ({ ownership, room }) => ownership.wantCategory(room.visit.roomId),
});
