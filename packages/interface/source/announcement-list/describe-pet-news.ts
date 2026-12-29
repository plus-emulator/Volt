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

export const describePetNews = (news: PetNews): string => {
  if (news.kind === 'nestRefused') return NEST_REFUSALS[news.refusal];
  if (news.kind === 'treated') return `${news.petName} ${PLANT_CHANGES[news.treatment]}, thanks to ${news.playerName}.`;
  return `Your plants made a seed! Its rarity is: ${describePlantRarity(news.rarity)}. It is in your inventory.`;
};
