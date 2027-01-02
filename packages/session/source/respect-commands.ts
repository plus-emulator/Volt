import { encodeRefillRespects } from '@volt/protocol/panel-packets.ts';
import type { Player } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class RespectCommands {
  readonly #player: Player;
  readonly #send: PacketSender;

  constructor(player: Player, send: PacketSender) {
    this.#player = player;
    this.#send = send;
  }

  readonly refill = (): void => {
    this.#send(encodeRefillRespects());
    this.#player.refillRespects();
  };
}
