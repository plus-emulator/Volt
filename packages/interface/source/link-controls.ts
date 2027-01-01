export const SHOP_LINK = 'catalog/open';

export const EVENT_SHOP_LINK = 'catalog/open/room_ad';

export interface LinkControls {
  readonly loadReach: () => Promise<(link: string) => boolean>;
  readonly follow: (link: string) => void;
}

export const writeOfferLink = (offerId: number): string => `catalog/open/offerId/${offerId}`;
