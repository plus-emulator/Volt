import type { MarketFurniture, Marketplace, MarketSearch, NewMarketOffer } from '@volt/world';

interface MarketplaceCommands {
  readonly requestRules: () => void;
  readonly search: (search: MarketSearch) => void;
  readonly buy: (offerId: number) => void;
  readonly requestOwn: () => void;
  readonly cancel: (offerId: number) => void;
  readonly cancelAll: () => void;
  readonly checkSelling: () => void;
  readonly sell: (offer: NewMarketOffer) => void;
  readonly requestHistory: (furniture: Pick<MarketFurniture, 'kind' | 'typeId'>) => void;
}

export interface MarketplaceControls {
  readonly marketplace: Marketplace;
  readonly commands: MarketplaceCommands;
}
