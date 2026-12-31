import { groomHorse } from '@volt/world';
import { loadFurnitureTexts } from './furniture-texts.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { ArtSources, RoomArt } from './room-art.ts';

const HORSE_TYPE = 15;
const HORSE_DIRECTION = 2;
const SHOWN_COAT = 2;
const COAT = /^coat (\d+)$/;

type HorsePainter = (typeId: number | undefined) => Promise<ImageData | undefined>;

export const createHorsePainter = (art: RoomArt, { assetUrl, names }: ArtSources): HorsePainter => {
  const loadTreatments = keepLoaded(async () =>
    loadFurnitureTexts(`${assetUrl}/packed/furniture-treatments.txt`, await names),
  );
  const treatHorse = async (treatment = ''): Promise<string> => {
    const [, coat] = COAT.exec(treatment) ?? [];
    if (!coat) return groomHorse(SHOWN_COAT, treatment);
    const horse = await art.loadPetArt(HORSE_TYPE);
    return groomHorse(horse?.coats.get(Number(coat)) ?? SHOWN_COAT);
  };
  return async (typeId) => {
    const treatment = typeId === undefined ? undefined : (await loadTreatments()).floor.get(typeId);
    return art.loadFigureImage({ kind: 'pet', figure: await treatHorse(treatment) }, HORSE_DIRECTION);
  };
};
