import {
  encodeBuyOffer,
  encodeCheckPetName,
  encodeGiveOffer,
  encodeOpenCataloguePage,
  encodeRequestBreeds,
  encodeRedeemVoucher,
  encodeRequestCatalogue,
} from '@volt/protocol';
import { NO_CHOSEN_OFFER, SHOP_MODE } from './catalogue-modes.ts';
import type { PacketSender } from './packet-sender.ts';

const PLAIN_WRAPPING = { boxTypeId: 187, boxNumber: 0, ribbonNumber: 0 };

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

  openPage(pageId: number): void {
    this.#send(encodeOpenCataloguePage({ pageId, offerId: NO_CHOSEN_OFFER, mode: SHOP_MODE }));
  }

  buy({ offerId, pageId, quantity, request }: Purchase): void {
    this.#send(encodeBuyOffer({ pageId, offerId, request, quantity }));
  }

  give({ offerId, pageId, request }: Purchase, recipientName: string): void {
    this.#send(
      encodeGiveOffer({ pageId, offerId, request, recipientName, message: '', ...PLAIN_WRAPPING, isSenderShown: true }),
    );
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
