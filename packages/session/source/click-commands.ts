import { encodeChooseMenuEntry, encodeClickAvatar, encodeClickFurniture } from '@volt/protocol';
import { type HolderReference, writePick } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const EVERY_FURNITURE = 0;

export class ClickCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  clickFurniture(furniture: HolderReference): void {
    this.#send(encodeClickFurniture({ furnitureId: writePick(furniture), category: EVERY_FURNITURE }));
  }

  clickAvatar(roomIndex: number): void {
    this.#send(encodeClickAvatar({ roomIndex }));
  }

  readonly chooseMenuEntry = (holder: HolderReference, entryId: number): void =>
    this.#send(encodeChooseMenuEntry({ isForAvatar: holder.kind === 'avatar', holderId: writePick(holder), entryId }));
}
