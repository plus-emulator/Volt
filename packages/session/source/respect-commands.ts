import { encodeRefillRespects } from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

export class RespectCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly refill = (): void => this.#send(encodeRefillRespects());
}
