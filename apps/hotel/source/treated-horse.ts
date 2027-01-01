import type { PetGroomer } from '@volt/interface';
import { groomHorse } from '@volt/world';
import type { RoomArt } from './room-art.ts';

const HORSE_DIRECTION = 2;
const SHOWN_COAT = 2;

export const loadTreatedHorse = async (
  art: RoomArt,
  groomer: Promise<PetGroomer>,
  productTypeId: number | undefined,
): Promise<ImageData | undefined> => {
  const horse = groomHorse(SHOWN_COAT);
  const figure = productTypeId === undefined ? horse : (await groomer)(horse, productTypeId);
  return art.loadFigureImage({ kind: 'pet', figure }, HORSE_DIRECTION);
};
