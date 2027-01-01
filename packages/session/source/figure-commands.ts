import {
  encodeChangeFigure,
  encodeRequestPopularFigures,
  encodeRequestSavedFigures,
  encodeSaveFigure,
} from '@volt/protocol/panel-packets.ts';
import type { SavedFigure } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const POPULAR_FIGURE_COUNT = 20;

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

  readonly requestPopular = (): void => {
    this.#send(encodeRequestPopularFigures({ count: POPULAR_FIGURE_COUNT }));
  };

  readonly save = (slot: number, { figure, gender }: SavedFigure): void => {
    this.#send(encodeSaveFigure({ slot, figure, gender }));
    this.requestSaved();
  };
}
