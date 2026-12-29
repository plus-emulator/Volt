import { encodeBuyRoomEvent, encodeRequestEventCategories, encodeRequestPromotableRooms } from '@volt/protocol';
import type { NewRoomEvent } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class RoomEventCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly requestRooms = (): void => this.#send(encodeRequestPromotableRooms());

  readonly requestCategories = (): void => this.#send(encodeRequestEventCategories());

  readonly buy = (event: NewRoomEvent): void => this.#send(encodeBuyRoomEvent({ ...event, isExtending: false }));
}
