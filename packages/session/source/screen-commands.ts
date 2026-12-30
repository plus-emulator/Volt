import {
  encodeAnswerScreen,
  encodeCloseScreen,
  encodeRequestScreenSetup,
  encodeSaveScreen,
} from '@volt/protocol/panel-packets.ts';
import type { WiredScreen } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class ScreenCommands {
  readonly #send: PacketSender;
  #lastRequestId = 0;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly answer = (furnitureId: number, input: string): void => {
    this.#lastRequestId += 1;
    this.#send(encodeAnswerScreen({ furnitureId, requestId: this.#lastRequestId, input, value: '' }));
  };

  readonly close = (furnitureId: number): void => this.#send(encodeCloseScreen({ furnitureId }));

  readonly requestSetup = (furnitureId: number): void => this.#send(encodeRequestScreenSetup({ furnitureId }));

  readonly save = (screen: WiredScreen): void => this.#send(encodeSaveScreen({ screen }));
}
