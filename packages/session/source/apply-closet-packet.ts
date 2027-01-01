import type { Closet } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyClosetPacket = createApplier<Closet>({
  soldGarmentsListed: (closet, { garmentIds }) => closet.replaceOwnedGarments(garmentIds),
  popularFiguresListed: (closet, { figures }) => closet.replacePopularFigures(figures),
  savedFiguresListed: (closet, { savedFigures }) =>
    closet.replaceSavedFigures(savedFigures.map(({ figure, gender, slot }) => [slot, { figure, gender }])),
});
