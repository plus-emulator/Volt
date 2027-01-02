import type { OwnedBot, OwnedPet } from '@volt/protocol';
import { choosePlantPosture, type Companions, type OwnedCompanion } from '@volt/world';
import { BOT_SETTINGS } from './bot-settings.ts';
import { readBotSpeech } from './bot-speech.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readPetCondition } from './read-pet-condition.ts';
import { writePetFigure } from './write-pet-figure.ts';

const BREEDING_TRICK = 46;

const readPet = (pet: OwnedPet): OwnedCompanion => {
  const figure = writePetFigure(pet);
  return {
    kind: 'pet',
    id: pet.id,
    name: pet.name,
    figure,
    gender: '',
    motto: '',
    plantRarity: pet.rarity < 0 ? undefined : pet.rarity,
    petPosture: choosePlantPosture({ figure, petLevel: pet.level }),
  };
};

const readBot = (bot: OwnedBot): OwnedCompanion => ({
  ...bot,
  kind: 'bot',
  plantRarity: undefined,
  petPosture: undefined,
});

export const applyCompanionsPacket = createPanelApplier<Companions>({
  petsListed: (companions, { pets }) => companions.list('pet', pets.map(readPet)),
  petAdded: (companions, { pet }) => companions.add(readPet(pet)),
  petRemoved: (companions, { petId }) => companions.remove({ kind: 'pet', id: petId }),
  botsListed: (companions, { bots }) => companions.list('bot', bots.map(readBot)),
  petDescribed: (companions, condition) => companions.describePet(readPetCondition(condition)),
  petTricksListed: (companions, { learnedTricks, petId, tricks }) =>
    companions.listTricks({
      petId,
      tricks: tricks.filter((trick) => trick !== BREEDING_TRICK),
      learnedTricks: new Set(learnedTricks),
    }),
  botSettingDescribed: (companions, { botId, setting, value }) => {
    if (setting === BOT_SETTINGS.speech) companions.describeSpeech(readBotSpeech(botId, value));
  },
});
