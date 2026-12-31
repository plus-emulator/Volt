import type { TargetedOffers } from '@volt/world';

export interface TargetedOfferControls {
  readonly targetedOffers: TargetedOffers;
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly commands: {
    readonly request: () => void;
    readonly minimize: (isMinimized: boolean) => void;
    readonly buy: (offerId: number, amount: number) => void;
  };
}
