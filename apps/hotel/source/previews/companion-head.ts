import type { Painters } from '@volt/interface';
import { readPetFigure } from '@volt/scene';
import { paintImage } from '../room-view/paint-image.ts';
import { paintPet } from './paint-pet.ts';
import type { RoomArt } from '../room-view/room-art.ts';

const FRONT_DIRECTION = 3;
const WHOLE_PET_DIRECTIONS: ReadonlyMap<number, number> = new Map([
  [15, 2],
  [16, 2],
  [26, FRONT_DIRECTION],
  [27, FRONT_DIRECTION],
  [35, FRONT_DIRECTION],
]);

const paintPetHead = async (art: RoomArt, figure: string) => {
  const { typeId } = readPetFigure(figure);
  const petArt = await art.loadPetArt(typeId);
  const wholeDirection = WHOLE_PET_DIRECTIONS.get(typeId);
  return paintPet(
    wholeDirection ? petArt?.drawFullFigure(figure, wholeDirection) : petArt?.portray(figure, FRONT_DIRECTION),
  );
};

const paintHead = async (art: RoomArt, figure: string) => {
  const head = (await art.loadPlainFigure(figure)).portray(FRONT_DIRECTION)?.head;
  return head && paintImage(head);
};

export const loadCompanionHead = (
  art: RoomArt,
  { figure, kind }: Parameters<Painters['loadCompanionHead']>[0],
): Promise<ImageData | undefined> => (kind === 'pet' ? paintPetHead : paintHead)(art, figure);
