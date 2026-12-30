import type { IncomingPacket, InventoryListedPacket } from '@volt/protocol';
import { encodeRequestInventory } from '@volt/protocol/panel-packets.ts';
import type { Inventory } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class InventoryCommands {
  readonly #inventory: Inventory;
  readonly #send: PacketSender;
  #isAwaited = false;
  #isOutdated = false;

  constructor(inventory: Inventory, send: PacketSender) {
    this.#inventory = inventory;
    this.#send = send;
  }

  follow(packet: IncomingPacket): void {
    if (packet.kind === 'inventoryOutdated') this.#refresh();
    if (packet.kind === 'inventoryListed') this.#finish(packet);
  }

  readonly request = (): void => {
    this.#isAwaited = true;
    this.#send(encodeRequestInventory());
  };

  stopAwaiting(): void {
    this.#isAwaited = false;
  }

  #refresh(): void {
    if (this.#isAwaited) this.#isOutdated = true;
    else if (this.#inventory.furniture) this.request();
  }

  #finish({ pageCount, pageNumber }: InventoryListedPacket): void {
    if (pageNumber < pageCount - 1) return;
    this.#isAwaited = false;
    if (!this.#isOutdated) return;
    this.#isOutdated = false;
    this.request();
  }
}
