import type { PetGroomer } from '@volt/interface';
import { readPetFigure } from '@volt/scene';
import { groomHorse } from '@volt/world';
import { paintPet } from './paint-pet.ts';
import type { RoomArt } from '../room-view/room-art.ts';

const HORSE_DIRECTION = 2;
const SHOWN_COAT = 2;
const PLAIN_HORSE = `15 ${SHOWN_COAT} FFFFFF 0`;

const treatHorse = (groom: PetGroomer, productTypeId: number): string => {
  const treated = groom(PLAIN_HORSE, productTypeId);
  const hasNewPart = readPetFigure(treated).customParts.size > 0;
  return hasNewPart ? treated : groom(groomHorse(SHOWN_COAT), productTypeId);
};

export const loadTreatedHorse = async (
  art: RoomArt,
  groomer: Promise<PetGroomer>,
  productTypeId: number | undefined,
): Promise<ImageData | undefined> => {
  const figure = productTypeId === undefined ? PLAIN_HORSE : treatHorse(await groomer, productTypeId);
  return paintPet((await art.loadPetOf(figure))?.drawFullFigure(figure, HORSE_DIRECTION));
};
