import { encodeMarkSeen } from '@volt/protocol/panel-packets.ts';
import type { NewThingId, NewThingKind, NewThings } from '@volt/world';
import { NEW_THING_CATEGORIES } from './new-thing-categories.ts';
import type { PacketSender } from './packet-sender.ts';

export class NewThingsCommands {
  readonly #newThings: NewThings;
  readonly #send: PacketSender;

  constructor(newThings: NewThings, send: PacketSender) {
    this.#newThings = newThings;
    this.#send = send;
  }

  readonly markSeen = (kind: NewThingKind, ids?: readonly NewThingId[]): void => {
    const newIds = this.#newThings.findIds(kind);
    if (newIds.size === 0) return;
    this.#newThings.remove(kind, ids ?? newIds);
    if (this.#newThings.findIds(kind).size > 0) return;
    for (const category of NEW_THING_CATEGORIES[kind]) this.#send(encodeMarkSeen({ category }));
  };
}
