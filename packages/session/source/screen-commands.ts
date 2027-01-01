import {
  encodeAnswerScreen,
  encodeCloseScreen,
  encodeRequestScreenSetup,
  encodeSaveScreen,
} from '@volt/protocol/panel-packets.ts';
import type { WiredScreen, WiredScreens } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class ScreenCommands {
  readonly #screens: WiredScreens;
  readonly #send: PacketSender;
  #lastRequestId = 0;

  constructor(screens: WiredScreens, send: PacketSender) {
    this.#screens = screens;
    this.#send = send;
  }

  readonly answer = (furnitureId: number, input: string): void => {
    this.#lastRequestId += 1;
    this.#send(encodeAnswerScreen({ furnitureId, requestId: this.#lastRequestId, input, value: '' }));
  };

  readonly close = (furnitureId: number): void => this.#send(encodeCloseScreen({ furnitureId }));

  readonly requestSetup = (furnitureId: number): void => this.#send(encodeRequestScreenSetup({ furnitureId }));

  readonly forgetProblem = (): void => this.#screens.forgetProblem();

  readonly closeSetup = (): void => this.#screens.closeSetup();

  readonly save = (screen: WiredScreen): void => this.#send(encodeSaveScreen({ screen }));
}
