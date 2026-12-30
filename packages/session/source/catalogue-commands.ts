import {
  encodeBuyOffer,
  encodeCheckPetName,
  encodeGiveOffer,
  encodeOpenCataloguePage,
  encodeRequestBreeds,
  encodeRequestCatalogueOffer,
  encodeRedeemVoucher,
  encodeRequestCatalogue,
  encodeRequestWrappings,
} from '@volt/protocol';
import type { WrappedGift } from '@volt/world';
import { NO_CHOSEN_OFFER, SHOP_MODE } from './catalogue-modes.ts';
import type { PacketSender } from './packet-sender.ts';

export interface Purchase {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}

export class CatalogueCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  request(): void {
    this.#send(encodeRequestCatalogue({ mode: SHOP_MODE }));
  }

  openPage(pageId: number, chosenOfferId = NO_CHOSEN_OFFER): void {
    this.#send(encodeOpenCataloguePage({ pageId, offerId: chosenOfferId, mode: SHOP_MODE }));
  }

  requestOffer(offerId: number): void {
    this.#send(encodeRequestCatalogueOffer({ offerId }));
  }

  buy({ offerId, pageId, quantity, request }: Purchase): void {
    this.#send(encodeBuyOffer({ pageId, offerId, request, quantity }));
  }

  requestWrappings(): void {
    this.#send(encodeRequestWrappings());
  }

  give({ offer, wrapping, ...gift }: WrappedGift): void {
    this.#send(encodeGiveOffer({ ...gift, ...wrapping, offerId: offer.id, isSenderShown: true }));
  }

  requestBreeds(productCode: string): void {
    this.#send(encodeRequestBreeds({ productCode }));
  }

  checkPetName(name: string): void {
    this.#send(encodeCheckPetName({ name }));
  }

  redeemVoucher(code: string): void {
    this.#send(encodeRedeemVoucher({ code }));
  }
}
