import { encodeRecycle, encodeRequestRecycler, encodeRequestRecyclerPrizes } from '@volt/protocol';
import type { PacketSender } from './packet-sender.ts';

export class RecyclerCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly requestStatus = (): void => this.#send(encodeRequestRecycler());

  readonly requestPrizes = (): void => this.#send(encodeRequestRecyclerPrizes());

  readonly recycle = (furnitureIds: readonly number[]): void => this.#send(encodeRecycle({ furnitureIds }));
}
