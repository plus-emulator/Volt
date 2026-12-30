import { encodeOpenProfile, encodeRequestRelationships } from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

export class ProfileCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly open = (accountId: number): void => {
    this.#send(encodeOpenProfile({ accountId, canOpen: true }));
  };

  readonly requestRelationships = (accountId: number): void => {
    this.#send(encodeRequestRelationships({ accountId }));
  };
}
