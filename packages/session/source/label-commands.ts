import { encodeStyleLabel, encodeWriteLabel } from '@volt/protocol/panel-packets.ts';
import type { LabelStyle } from '@volt/world';
import { LABEL_AUDIENCES } from './label-audiences.ts';
import type { PacketSender } from './packet-sender.ts';

export class LabelCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly write = (furnitureId: number, text: string): void => this.#send(encodeWriteLabel({ furnitureId, text }));

  readonly style = (furnitureId: number, { color, isAlwaysOpen, isForEveryone }: LabelStyle): void => {
    const audience = isForEveryone ? LABEL_AUDIENCES.everyone : LABEL_AUDIENCES.inspectors;
    this.#send(encodeStyleLabel({ furnitureId, color, audience, isAlwaysOpen: isAlwaysOpen && isForEveryone }));
  };
}
