import { type MarketFurniture, readMarketFurniture } from './market-furniture.ts';
import type { PacketReader } from './packet-reader.ts';

const OPEN_STATE = 1;

export interface OwnMarketOffer {
  readonly id: number;
  readonly state: number;
  readonly furniture: MarketFurniture;
  readonly price: number;
  readonly minutesLeft: number;
  readonly averagePrice: number;
  readonly endedAt: number;
}

export const readOwnMarketOffer = (reader: PacketReader): OwnMarketOffer => {
  const offer = {
    id: reader.readInteger(),
    state: reader.readInteger(),
    furniture: readMarketFurniture(reader),
    price: reader.readInteger(),
    minutesLeft: reader.readInteger(),
    averagePrice: reader.readInteger(),
  };
  return { ...offer, endedAt: offer.state === OPEN_STATE ? 0 : reader.readLong() };
};
