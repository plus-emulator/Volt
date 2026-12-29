import {
  encodeBuyMarketOffer,
  encodeCancelMarketOffer,
  encodeCheckSelling,
  encodeClaimEarnings,
  encodePlaceMarketOffer,
  encodeRequestMarketHistory,
  encodeRequestMarketplace,
  encodeRequestOwnMarketOffers,
  encodeSearchMarketOffers,
} from '@volt/protocol';
import type { MarketFurniture, Marketplace, MarketSearch, NewMarketOffer } from '@volt/world';
import { numberMarketKind } from './market-numbers.ts';
import type { PacketSender } from './packet-sender.ts';

const ANY_PRICE = -1;
const ORDER_NUMBERS: Readonly<Record<MarketSearch['order'], number>> = { dearest: 1, cheapest: 2 };
const MARKETPLACE_EARNINGS = 3;

export class MarketplaceCommands {
  readonly #marketplace: Marketplace;
  readonly #send: PacketSender;

  constructor(marketplace: Marketplace, send: PacketSender) {
    this.#marketplace = marketplace;
    this.#send = send;
  }

  readonly requestRules = (): void => this.#send(encodeRequestMarketplace());

  readonly search = ({ highestPrice, lowestPrice, order, query }: MarketSearch): void =>
    this.#send(
      encodeSearchMarketOffers({
        lowestPrice: lowestPrice ?? ANY_PRICE,
        highestPrice: highestPrice ?? ANY_PRICE,
        query,
        order: ORDER_NUMBERS[order],
      }),
    );

  readonly buy = (offerId: number): void => {
    this.#marketplace.startPurchase();
    this.#send(encodeBuyMarketOffer({ offerId }));
  };

  readonly requestOwn = (): void => this.#send(encodeRequestOwnMarketOffers());

  readonly cancel = (offerId: number): void => {
    this.#send(encodeCancelMarketOffer({ offerId }));
    this.requestOwn();
  };

  readonly collectProceeds = (): void => {
    this.#send(encodeClaimEarnings({ category: MARKETPLACE_EARNINGS }));
    this.requestOwn();
  };

  readonly checkSelling = (): void => this.#send(encodeCheckSelling());

  readonly sell = ({ furnitureIds, kind, price }: NewMarketOffer): void =>
    this.#send(encodePlaceMarketOffer({ price, furnitureKind: numberMarketKind(kind), furnitureIds }));

  readonly requestHistory = ({ kind, typeId }: Pick<MarketFurniture, 'kind' | 'typeId'>): void =>
    this.#send(encodeRequestMarketHistory({ furnitureKind: numberMarketKind(kind), typeId }));
}
