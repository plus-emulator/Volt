import type { CatalogueOffer } from '@volt/world';
import { isSoldOut } from './limited-supply.tsx';

export const findPurchaseObstacle = (
  offer: CatalogueOffer,
  isClubMember: boolean,
): 'soldOut' | 'clubOnly' | undefined => {
  if (isSoldOut(offer)) return 'soldOut';
  return offer.clubLevel > 0 && !isClubMember ? 'clubOnly' : undefined;
};
