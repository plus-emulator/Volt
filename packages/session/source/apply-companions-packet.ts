import type { OwnedBot, OwnedPet } from '@volt/protocol';
import type { Companions, OwnedCompanion } from '@volt/world';
import { BOT_SETTINGS } from './bot-settings.ts';
import { readBotSpeech } from './bot-speech.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const BREEDING_TRICK = 46;

const writePetFigure = ({ color, paletteNumber, parts, typeId }: OwnedPet): string =>
  [
    typeId,
    paletteNumber,
    color,
    parts.length,
    ...parts.flatMap((part) => [part.layerNumber, part.partNumber, part.paletteNumber]),
  ].join(' ');

const readPet = (pet: OwnedPet): OwnedCompanion => ({
  kind: 'pet',
  id: pet.id,
  name: pet.name,
  figure: writePetFigure(pet),
  gender: '',
  motto: '',
  level: pet.level,
});

const readBot = (bot: OwnedBot): OwnedCompanion => ({ ...bot, kind: 'bot', level: 0 });

const COMPANIONS_PACKET_APPLIERS: PacketAppliers<Companions> = {
  petsListed: (companions, { pets }) => companions.list('pet', pets.map(readPet)),
  petAdded: (companions, { pet }) => companions.add(readPet(pet)),
  petRemoved: (companions, { petId }) => companions.remove({ kind: 'pet', id: petId }),
  botsListed: (companions, { bots }) => companions.list('bot', bots.map(readBot)),
  petDescribed: (companions, condition) => companions.describePet(condition),
  petTricksListed: (companions, { learnedTricks, petId, tricks }) =>
    companions.listTricks({
      petId,
      tricks: tricks.filter((trick) => trick !== BREEDING_TRICK),
      learnedTricks: new Set(learnedTricks),
    }),
  botSettingDescribed: (companions, { botId, setting, value }) => {
    if (setting === BOT_SETTINGS.speech) companions.describeSpeech(readBotSpeech(botId, value));
  },
};

export const applyCompanionsPacket = <Kind extends keyof PacketByKind>(
  companions: Companions,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => COMPANIONS_PACKET_APPLIERS[kind]?.(companions, packet, performance.now());
