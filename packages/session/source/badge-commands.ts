import { encodeRequestBadges } from '@volt/protocol';
import {
  encodeRequestBadgeDescription,
  encodeRequestWornBadges,
  encodeWearBadges,
} from '@volt/protocol/panel-packets.ts';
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

  readonly requestDescription = (code: string): void => {
    this.#send(encodeRequestBadgeDescription({ code }));
  };

  readonly wear = (slots: BadgeSlots): void => {
    this.#send(encodeWearBadges({ codes: slots.map((badge) => badge?.code ?? '') }));
  };
}
