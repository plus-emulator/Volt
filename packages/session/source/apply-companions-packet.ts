import type { BredSeed as BredSeedPacket, OwnedBot, OwnedPet } from '@volt/protocol';
import type { BredSeed, Companions, OwnedCompanion } from '@volt/world';
import { BOT_SETTINGS } from './bot-settings.ts';
import { readBotSpeech } from './bot-speech.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readPetCondition } from './read-pet-condition.ts';
import { writePetFigure } from './write-pet-figure.ts';

const BREEDING_TRICK = 46;

const readPet = (pet: OwnedPet): OwnedCompanion => ({
  kind: 'pet',
  id: pet.id,
  name: pet.name,
  figure: writePetFigure(pet),
  gender: '',
  motto: '',
  level: pet.level,
  plantRarity: pet.rarity < 0 ? undefined : pet.rarity,
});

const MISSING_SEED = -1;

const readSeed = ({ furnitureId, hasMutation, ownerId, ownerName, rarity, typeId }: BredSeedPacket): BredSeed => ({
  furnitureId,
  typeId,
  ownerId,
  ownerName,
  rarity,
  hasMutation,
});

const readBot = (bot: OwnedBot): OwnedCompanion => ({ ...bot, kind: 'bot', level: 0, plantRarity: undefined });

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
  petsBred: (companions, { secondSeed, seed }) =>
    companions.showBredSeeds(
      [seed, secondSeed].filter(({ furnitureId }) => furnitureId !== MISSING_SEED).map(readSeed),
    ),
  botSettingDescribed: (companions, { botId, setting, value }) => {
    if (setting === BOT_SETTINGS.speech) companions.describeSpeech(readBotSpeech(botId, value));
  },
});
