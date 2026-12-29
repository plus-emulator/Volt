import { encodeOpenProfile, encodeRequestRelationships, encodeRequestWornBadges } from '@volt/protocol';
import type { PacketSender } from './packet-sender.ts';

export class ProfileCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly open = (accountId: number): void => {
    this.#send(encodeOpenProfile({ accountId, canOpen: true }));
    this.#send(encodeRequestRelationships({ accountId }));
    this.#send(encodeRequestWornBadges({ accountId }));
  };
}
