import {
  encodeAcceptTrade,
  encodeCancelTrade,
  encodeConfirmTrade,
  encodeOfferFurniture,
  encodeReconsiderTrade,
  encodeStartTrade,
  encodeWithdrawFurniture,
} from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

export class TradeCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly start = (roomIndex: number): void => {
    this.#send(encodeStartTrade({ roomIndex }));
  };

  readonly offer = (furnitureIds: readonly number[]): void => {
    this.#send(encodeOfferFurniture({ furnitureIds }));
  };

  readonly withdraw = (furnitureId: number): void => {
    this.#send(encodeWithdrawFurniture({ furnitureId }));
  };

  readonly accept = (): void => {
    this.#send(encodeAcceptTrade());
  };

  readonly reconsider = (): void => {
    this.#send(encodeReconsiderTrade());
  };

  readonly confirm = (): void => {
    this.#send(encodeConfirmTrade());
  };

  readonly cancel = (): void => {
    this.#send(encodeCancelTrade());
  };
}
