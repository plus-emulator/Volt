import {
  encodeRequestClub,
  encodeRequestClubGifts,
  encodeRequestClubOffers,
  encodeRequestPayday,
  encodeTakeClubGift,
} from '@volt/protocol';
import type { PacketSender } from './packet-sender.ts';

const CLUB_NAME = 'habbo_club';
const SHOP_WINDOW = 1;

export class ClubCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly requestMembership = (): void => {
    this.#send(encodeRequestClub({ name: CLUB_NAME }));
  };

  readonly requestOffers = (): void => {
    this.requestMembership();
    this.#send(encodeRequestClubOffers({ windowId: SHOP_WINDOW }));
    this.#send(encodeRequestPayday());
  };

  readonly requestGifts = (): void => this.#send(encodeRequestClubGifts());

  readonly takeGift = (productCode: string): void => this.#send(encodeTakeClubGift({ productCode }));
}
