import type { MarketFurniture, Marketplace, MarketSearch, NewMarketOffer, Purse } from '@volt/world';
import type { FurnitureDescriber, FurnitureDescriptionFinder } from './building-controls.ts';
import type { FurniturePainterLoader } from './furniture-painter.ts';

interface MarketplaceCommands {
  readonly requestRules: () => void;
  readonly search: (search: MarketSearch) => void;
  readonly buy: (offerId: number) => void;
  readonly requestOwn: () => void;
  readonly cancel: (offerId: number) => void;
  readonly checkSelling: () => void;
  readonly sell: (offer: NewMarketOffer) => void;
  readonly requestHistory: (furniture: Pick<MarketFurniture, 'kind' | 'typeId'>) => void;
}

export interface MarketplaceControls {
  readonly marketplace: Marketplace;
  readonly commands: MarketplaceCommands;
  readonly purse: Purse;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDescriptions: () => Promise<FurnitureDescriptionFinder>;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly locateImage: (path: string) => string;
}
