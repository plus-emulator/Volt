import type { PetNews, PlantTreatment } from '@volt/world';
import type { Wording } from '../window-texts.tsx';

const PLANT_CHANGES: Readonly<Record<PlantTreatment, string>> = {
  revived: 'is alive again',
  rebred: 'can breed again',
  fertilised: 'is fully grown',
};

type PetNewsDescribers = {
  readonly [Kind in PetNews['kind']]: (news: Extract<PetNews, { readonly kind: Kind }>) => Wording;
};

const PET_NEWS_DESCRIBERS: PetNewsDescribers = {
  treated: ({ petName, playerName, treatment }) => `${petName} ${PLANT_CHANGES[treatment]}, thanks to ${playerName}.`,
  leveledUp: ({ level, petName }) => ({
    key: 'notifications.text.petlevel',
    values: { pet_name: petName, level },
  }),
  scratched: ({ petName }) => ({ key: 'widget.chatbubble.petrespect', values: { petname: petName } }),
};

export const describePetNews = <Kind extends PetNews['kind']>(
  kind: Kind,
  news: Extract<PetNews, { readonly kind: Kind }>,
): Wording => PET_NEWS_DESCRIBERS[kind](news);
