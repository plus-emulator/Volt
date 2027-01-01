import type { FigureControls, Painters, PetGroomer } from '@volt/interface';
import { paintImage } from './paint-image.ts';
import { paintPet } from './paint-pet.ts';
import { paintPortrait } from './paint-portrait.ts';
import { type ArtSources, dressPlainly, type RoomArt } from './room-art.ts';

interface PainterSources {
  readonly art: RoomArt;
  readonly artSources: Pick<ArtSources, 'badgeComposer' | 'openHabbicons'>;
}

const FACE_PREFIX = 'hd-';
const PET_BACKDROP = 'transparent';

const loadPortrait =
  (art: RoomArt): Painters['loadPortrait'] =>
  async ({ figure, kind }) => {
    if (kind === 'pet') {
      const face = await paintPet((await art.loadPetOf(figure))?.portray(figure));
      return face && { face, shirtColor: PET_BACKDROP };
    }
    const portrait = (await art.loadPlainFigure(figure)).portray();
    return portrait && paintPortrait(portrait);
  };

export const createFigurePainters = (
  art: RoomArt,
): Pick<ReturnType<FigureControls['openPainter']>, 'loadFigureImage' | 'loadGarmentImage'> => ({
  loadFigureImage: async ({ figure, kind, petPosture }, direction) => {
    if (kind === 'pet') return paintPet((await art.loadPetOf(figure))?.drawFullFigure(figure, direction, petPosture));
    const image = (await art.loadPlainFigure(figure)).drawFullFigure(direction);
    return image && paintImage(image);
  },
  loadGarmentImage: async (garment) => {
    const garmentArt = await art.findFigureArt(dressPlainly(garment));
    const image = garment.startsWith(FACE_PREFIX) ? garmentArt?.portray()?.head : garmentArt?.drawGarment();
    return image && paintImage(image);
  },
});

export const createInterfacePainters = (
  { art, artSources: { badgeComposer, openHabbicons } }: PainterSources,
  loadPetGroomer: () => Promise<PetGroomer>,
): Painters => ({
  loadPortrait: loadPortrait(art),
  loadCompanionHead: async (companion) => (await import('./painting.ts')).loadCompanionHead(art, companion),
  loadBotImage: async (figure, view) => (await import('./painting.ts')).loadBotImage(art, figure, view),
  loadTintedIcon: async (furniture) => (await import('./painting.ts')).loadTintedIcon(art, furniture),
  loadFigureImage: createFigurePainters(art).loadFigureImage,
  loadTurnedFigure: async (figure, direction) => {
    const image = (await art.loadPlainFigure(figure)).drawFullFigure(direction);
    return image && { picture: paintImage(image), x: image.offsetX, y: image.offsetY };
  },
  loadBreedColors: async (typeId) => (await art.loadPetArt(typeId))?.breedColors ?? new Map(),
  loadTreatedHorse: async (productTypeId) =>
    (await import('./painting.ts')).loadTreatedHorse(art, loadPetGroomer(), productTypeId),
  loadBadgeImage: async (code) => paintImage(await badgeComposer.compose(code)),
  loadHabbiconImage: async (habbiconId) => {
    const picture = await (await openHabbicons()).loadPicture(habbiconId);
    return picture && paintImage(picture);
  },
  loadRightFacingHabbicon: async (habbiconId) =>
    (await import('./right-facing-habbicon.ts')).loadRightFacingHabbicon(await openHabbicons(), habbiconId),
  loadHabbiconSetImage: async (setId) => {
    const icon = await (await openHabbicons()).loadSetIcon(setId);
    return icon && paintImage(icon);
  },
});
