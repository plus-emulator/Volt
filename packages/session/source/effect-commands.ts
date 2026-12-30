import { encodeStartEffect, encodeWearEffect } from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

const NO_EFFECT = 0;

export class EffectCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly start = (effectId: number): void => {
    this.#send(encodeStartEffect({ effectId }));
    this.wear(effectId);
  };

  readonly wear = (effectId: number): void => {
    this.#send(encodeWearEffect({ effectId }));
  };

  readonly takeOff = (): void => {
    this.wear(NO_EFFECT);
  };
}
