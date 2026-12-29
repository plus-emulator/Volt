import type { Club } from '@volt/world';

export interface ClubControls {
  readonly club: Club;
  readonly commands: {
    readonly requestMembership: () => void;
    readonly requestOffers: () => void;
    readonly requestGifts: () => void;
    readonly takeGift: (productCode: string) => void;
  };
}
