import { encodeChangeFigure, encodeRequestSavedFigures, encodeSaveFigure } from '@volt/protocol/panel-packets.ts';
import type { SavedFigure } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class FigureCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly wear = ({ figure, gender }: SavedFigure): void => {
    this.#send(encodeChangeFigure({ gender, figure }));
  };

  readonly requestSaved = (): void => {
    this.#send(encodeRequestSavedFigures());
  };

  readonly save = (slot: number, { figure, gender }: SavedFigure): void => {
    this.#send(encodeSaveFigure({ slot, figure, gender }));
    this.requestSaved();
  };
}
