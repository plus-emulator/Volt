import { encodeRateRoom, encodeToggleStaffPick } from '@volt/protocol';
import type { Room, RoomReputation } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const THUMBS_UP = 1;

interface ReputationWorld {
  readonly room: Room;
  readonly roomReputation: RoomReputation;
}

export class RoomReputationCommands {
  readonly #world: ReputationWorld;
  readonly #send: PacketSender;

  constructor(world: ReputationWorld, send: PacketSender) {
    this.#world = world;
    this.#send = send;
  }

  readonly praise = (): void => {
    this.#send(encodeRateRoom({ rating: THUMBS_UP }));
  };

  readonly toggleStaffPick = (): void => {
    const { room, roomReputation } = this.#world;
    this.#send(encodeToggleStaffPick({ roomId: room.visit.roomId }));
    roomReputation.markStaffPick(!roomReputation.isStaffPick);
  };
}
