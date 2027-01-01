import type { InventoryListedPacket } from '@volt/protocol';
import { encodeRequestInventory } from '@volt/protocol/panel-packets.ts';
import type { Inventory } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

export class InventoryCommands {
  static readonly follow = createApplier<InventoryCommands>({
    inventoryOutdated: (inventory) => inventory.#refresh(),
    inventoryListed: (inventory, packet) => inventory.#finish(packet),
  });
  readonly #inventory: Inventory;
  readonly #send: PacketSender;
  #isAwaited = false;
  #isOutdated = false;

  constructor(inventory: Inventory, send: PacketSender) {
    this.#inventory = inventory;
    this.#send = send;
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
