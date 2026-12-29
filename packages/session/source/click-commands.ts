import { encodeChooseMenuEntry, encodeClickAvatar, encodeClickFurniture } from '@volt/protocol';
import type { HolderReference } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const EVERY_FURNITURE = 0;

const writeHolderId = ({ id, kind }: HolderReference): number => (kind === 'wall' ? -id : id);

export class ClickCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  clickFurniture(furniture: HolderReference): void {
    this.#send(encodeClickFurniture({ furnitureId: writeHolderId(furniture), category: EVERY_FURNITURE }));
  }

  clickAvatar(roomIndex: number): void {
    this.#send(encodeClickAvatar({ roomIndex }));
  }

  readonly chooseMenuEntry = (holder: HolderReference, entryId: number): void =>
    this.#send(
      encodeChooseMenuEntry({ isForAvatar: holder.kind === 'avatar', holderId: writeHolderId(holder), entryId }),
    );
}
