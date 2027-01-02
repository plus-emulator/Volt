export const SHOP_LINK = 'catalog/open';
export const FRONT_PAGE_LINK = `${SHOP_LINK}/front_page`;
export const EVENT_SHOP_LINK = `${SHOP_LINK}/room_ad`;
export const EARNINGS_LINK = 'habboUI/open/vault';

export interface LinkControls {
  readonly loadReach: () => Promise<(link: string) => boolean>;
  readonly follow: (link: string) => void;
}

export const writeOfferLink = (offerId: number): string => `${SHOP_LINK}/offerId/${offerId}`;
