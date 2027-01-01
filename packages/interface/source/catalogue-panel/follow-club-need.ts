import type { CatalogueOffer, Club } from '@volt/world';
import { followSource } from '../follow-source.ts';

export const followClubNeed = (club: Club): ((offer: CatalogueOffer) => boolean) => {
  const isMember = followSource(club, ({ membership }) => (membership?.minutesLeft ?? 0) > 0);
  return ({ clubLevel }) => clubLevel > 0 && !isMember();
};
