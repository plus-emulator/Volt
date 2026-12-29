import { encodeRequestBadges, encodeRequestWornBadges, encodeWearBadges } from '@volt/protocol';
import type { BadgeSlots } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class BadgeCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly requestOwned = (): void => {
    this.#send(encodeRequestBadges());
  };

  readonly requestWorn = (accountId: number): void => {
    this.#send(encodeRequestWornBadges({ accountId }));
  };

  readonly wear = (slots: BadgeSlots): void => {
    this.#send(encodeWearBadges({ codes: slots.map((badge) => badge?.code ?? '') }));
  };
}
