import type { Club, Warehouse } from '@volt/world';

export const CLUB_PAGE_LINK = 'hc_membership';
export const CLUB_CENTER_LINK = 'habboUI/open/hccenter';

export interface ClubControls {
  readonly club: Club;
  readonly warehouse: Warehouse;
  readonly openHelp: (() => void) | undefined;
  readonly commands: {
    readonly requestMembership: () => void;
    readonly requestOffers: () => void;
    readonly requestGifts: () => void;
    readonly takeGift: (productCode: string) => void;
  };
}
