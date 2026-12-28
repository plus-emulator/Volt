import type { PacketReader } from './packet-reader.ts';

const PLAYER_KIND = 1;
const PET_KIND = 2;
const BOT_KIND = 4;

interface PlayerDetails {
  readonly kind: 'player';
  readonly gender: string;
  readonly groupId: number;
  readonly groupStatus: number;
  readonly groupName: string;
  readonly swimFigure: string;
  readonly achievementScore: number;
  readonly isModerator: boolean;
  readonly badgesRank: number;
  readonly roomGroupRole: number;
}

interface PetDetails {
  readonly kind: 'pet';
  readonly petType: number;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly rarity: number;
  readonly hasSaddle: boolean;
  readonly isRidden: boolean;
  readonly canBreed: boolean;
  readonly canHarvest: boolean;
  readonly canRevive: boolean;
  readonly hasBreedingPermission: boolean;
  readonly level: number;
  readonly posture: string;
}

interface BotDetails {
  readonly kind: 'bot';
  readonly gender: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly skills: readonly number[];
}

export type AvatarDetails = PlayerDetails | PetDetails | BotDetails;

const readPlayer = (reader: PacketReader): PlayerDetails => ({
  kind: 'player',
  gender: reader.readString(),
  groupId: reader.readInteger(),
  groupStatus: reader.readInteger(),
  groupName: reader.readString(),
  swimFigure: reader.readString(),
  achievementScore: reader.readInteger(),
  isModerator: reader.readBoolean(),
  badgesRank: reader.readInteger(),
  roomGroupRole: reader.readInteger(),
});

const readPet = (reader: PacketReader): PetDetails => ({
  kind: 'pet',
  petType: reader.readInteger(),
  ownerId: reader.readInteger(),
  ownerName: reader.readString(),
  rarity: reader.readInteger(),
  hasSaddle: reader.readBoolean(),
  isRidden: reader.readBoolean(),
  canBreed: reader.readBoolean(),
  canHarvest: reader.readBoolean(),
  canRevive: reader.readBoolean(),
  hasBreedingPermission: reader.readBoolean(),
  level: reader.readInteger(),
  posture: reader.readString(),
});

const readBot = (reader: PacketReader): BotDetails => ({
  kind: 'bot',
  gender: reader.readString(),
  ownerId: reader.readInteger(),
  ownerName: reader.readString(),
  skills: reader.readList((skillReader) => skillReader.readShort()),
});

const DETAILS_READERS: ReadonlyMap<number, (reader: PacketReader) => AvatarDetails> = new Map<
  number,
  (reader: PacketReader) => AvatarDetails
>([
  [PLAYER_KIND, readPlayer],
  [PET_KIND, readPet],
  [BOT_KIND, readBot],
]);

export const readAvatarDetails = (reader: PacketReader): AvatarDetails => {
  const kind = reader.readInteger();
  const readDetails = DETAILS_READERS.get(kind);
  if (!readDetails) throw new RangeError(`Avatar kind ${kind} is unknown`);
  return readDetails(reader);
};
