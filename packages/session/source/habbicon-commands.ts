import {
  encodeAddFavouriteHabbicon,
  encodeBuyHabbicon,
  encodeBuyHabbiconSet,
  encodeClaimHabbicon,
  encodeRemoveFavouriteHabbicon,
  encodeRequestHabbicons,
  encodeUseHabbicon,
} from '@volt/protocol/panel-packets.ts';
import type { PacketSender } from './packet-sender.ts';

export class HabbiconCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly request = (): void => {
    this.#send(encodeRequestHabbicons());
  };

  readonly buy = (habbiconId: number): void => {
    this.#send(encodeBuyHabbicon({ habbiconId }));
  };

  readonly buySet = (setId: number): void => {
    this.#send(encodeBuyHabbiconSet({ setId }));
  };

  readonly claim = (habbiconId: number): void => {
    this.#send(encodeClaimHabbicon({ habbiconId }));
  };

  readonly changeFavourite = (habbiconId: number, isFavourite: boolean): void => {
    this.#send(
      isFavourite ? encodeAddFavouriteHabbicon({ habbiconId }) : encodeRemoveFavouriteHabbicon({ habbiconId }),
    );
  };

  readonly use = (habbiconId: number): void => {
    this.#send(encodeUseHabbicon({ habbiconId }));
  };
}
