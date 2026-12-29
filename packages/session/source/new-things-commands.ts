import { encodeMarkSeen } from '@volt/protocol';
import type { NewThingKind, NewThings } from '@volt/world';
import { NEW_THING_CATEGORIES } from './new-thing-categories.ts';
import type { PacketSender } from './packet-sender.ts';

export class NewThingsCommands {
  readonly #newThings: NewThings;
  readonly #send: PacketSender;

  constructor(newThings: NewThings, send: PacketSender) {
    this.#newThings = newThings;
    this.#send = send;
  }

  readonly markSeen = (kind: NewThingKind): void => {
    if (this.#newThings.findIds(kind).size === 0) return;
    this.#newThings.clear(kind);
    for (const category of NEW_THING_CATEGORIES[kind]) this.#send(encodeMarkSeen({ category }));
  };
}
