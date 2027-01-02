import { decodePacket, type IncomingPacket, PacketStream } from '@volt/protocol';
import type { Groups, Room, WiredRoom } from '@volt/world';
import { applyDisguisesPacket } from './apply-disguises-packet.ts';
import { applyFurniturePacket } from './apply-furniture-packet.ts';
import { applyRoomPacket } from './apply-room-packet.ts';
import { applyShownGroupsPacket } from './apply-shown-groups-packet.ts';

export interface ShownWorld {
  readonly groups: Groups;
  readonly room: Room;
  readonly wiredRoom: Pick<WiredRoom, 'disguises'>;
}

const applyPacket = ({ groups, room, wiredRoom }: ShownWorld, packet: IncomingPacket, moment: number): void => {
  if (packet.kind === 'blockedListed') room.blockList.replace(packet.accountIds);
  applyShownGroupsPacket.at(moment)(groups, packet.kind, packet);
  applyRoomPacket.at(moment)(room, packet.kind, packet);
  applyFurniturePacket.at(moment)(room, packet.kind, packet);
  applyDisguisesPacket.at(moment)(wiredRoom.disguises, packet.kind, packet);
};

export const showRoom = (world: ShownWorld, packets: Uint8Array, moment: number): void => {
  world.room.clear();
  for (const frame of new PacketStream().split(packets)) {
    const packet = decodePacket(frame);
    if (packet) applyPacket(world, packet, moment);
  }
  if (world.room.floorPlan.length === 0) throw new Error('The packets have no floor plan');
};
