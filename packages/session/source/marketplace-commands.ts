import {
  encodeBuyMarketOffer,
  encodeCancelMarketOffer,
  encodeCheckSelling,
  encodePlaceMarketOffer,
  encodeRequestMarketHistory,
  encodeRequestMarketplace,
  encodeRequestOwnMarketOffers,
  encodeSearchMarketOffers,
  encodeTakeBackMarketOffers,
} from '@volt/protocol/panel-packets.ts';
import type { MarketFurniture, Marketplace, MarketSearch, NewMarketOffer } from '@volt/world';
import { numberMarketKind } from './market-numbers.ts';
import type { PacketSender } from './packet-sender.ts';

const ANY_PRICE = -1;

export class MarketplaceCommands {
  readonly #marketplace: Marketplace;
  readonly #send: PacketSender;

  constructor(marketplace: Marketplace, send: PacketSender) {
    this.#marketplace = marketplace;
    this.#send = send;
  }

  readonly requestRules = (): void => this.#send(encodeRequestMarketplace());

  readonly search = ({ highestPrice, lowestPrice, ...search }: MarketSearch): void =>
    this.#send(
      encodeSearchMarketOffers({
        lowestPrice: lowestPrice ?? ANY_PRICE,
        highestPrice: highestPrice ?? ANY_PRICE,
        ...search,
      }),
    );

  readonly buy = (offerId: number): void => {
    this.#marketplace.startPurchase();
    this.#send(encodeBuyMarketOffer({ offerId }));
  };

  readonly requestOwn = (): void => this.#send(encodeRequestOwnMarketOffers());

  readonly cancel = (offerId: number): void => this.#send(encodeCancelMarketOffer({ offerId }));

  readonly cancelAll = (): void => this.#send(encodeTakeBackMarketOffers());

  readonly checkSelling = (): void => this.#send(encodeCheckSelling());

  readonly sell = ({ furnitureIds, kind, price }: NewMarketOffer): void =>
    this.#send(encodePlaceMarketOffer({ price, furnitureKind: numberMarketKind(kind), furnitureIds }));

  readonly requestHistory = ({ kind, typeId }: Pick<MarketFurniture, 'kind' | 'typeId'>): void =>
    this.#send(encodeRequestMarketHistory({ furnitureKind: numberMarketKind(kind), typeId }));
}
