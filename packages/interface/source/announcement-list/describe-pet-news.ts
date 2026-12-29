import type { NestRefusal, PetNews, PlantTreatment } from '@volt/world';
import { describePlantRarity } from '../describe-plant-rarity.ts';

const PLANT_CHANGES: Readonly<Record<PlantTreatment, string>> = {
  revived: 'is alive again',
  rebred: 'can breed again',
  fertilised: 'is fully grown',
};

const NEST_REFUSALS: Readonly<Record<NestRefusal, string>> = {
  missing: 'There is no nest in this room.',
  unsuitable: 'No nest in this room suits this pet.',
  unreachable: 'Your pet cannot reach the nest.',
};

type PetNewsDescribers = {
  readonly [Kind in PetNews['kind']]: (news: Extract<PetNews, { readonly kind: Kind }>) => string;
};

const PET_NEWS_DESCRIBERS: PetNewsDescribers = {
  treated: ({ petName, playerName, treatment }) => `${petName} ${PLANT_CHANGES[treatment]}, thanks to ${playerName}.`,
  leveledUp: ({ level, petName }) => `Your pet ${petName} is now level ${level}.`,
  scratched: ({ petName }) => `${petName} was scratched!`,
  bred: ({ rarity }) =>
    `Your plants made a seed! Its rarity is: ${describePlantRarity(rarity)}. It is in your inventory.`,
  nestRefused: ({ refusal }) => NEST_REFUSALS[refusal],
};

export const describePetNews = <Kind extends PetNews['kind']>(
  kind: Kind,
  news: Extract<PetNews, { readonly kind: Kind }>,
): string => PET_NEWS_DESCRIBERS[kind](news);
