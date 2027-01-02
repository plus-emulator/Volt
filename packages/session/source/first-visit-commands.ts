import { encodeChangeName } from '@volt/protocol';
import { encodeChangeFigure, encodeChooseFirstRoom } from '@volt/protocol/panel-packets.ts';
import type { SavedFigure } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class FirstVisitCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly finishStyle = (name: string, { figure, gender }: SavedFigure): void => {
    this.#send(encodeChangeFigure({ gender, figure }));
    this.#send(encodeChangeName({ name }));
  };

  readonly chooseRoom = (roomType: string): void => {
    this.#send(encodeChooseFirstRoom({ roomType }));
  };
}
